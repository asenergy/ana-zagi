/* eslint-disable no-console */
import { setTimeout as sleep } from 'node:timers/promises';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { io as ioClient, type Socket } from 'socket.io-client';

const BASE = process.env.SMOKE_BASE ?? 'http://localhost:4000';

type ApiOptions = {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  body?: unknown;
  token?: string;
  rawBody?: Buffer;
  contentType?: string;
};

async function api<T = unknown>(path: string, opts: ApiOptions = {}): Promise<T> {
  const { method = 'GET', body, token, rawBody, contentType } = opts;
  const headers: Record<string, string> = {};
  if (token) headers.authorization = `Bearer ${token}`;
  let payload: BodyInit | undefined;
  if (rawBody !== undefined) {
    payload = rawBody as unknown as BodyInit;
    if (contentType) headers['content-type'] = contentType;
  } else if (body !== undefined) {
    payload = JSON.stringify(body);
    headers['content-type'] = 'application/json';
  }
  const url = path.startsWith('http') ? path : `${BASE}${path}`;
  const res = await fetch(url, { method, headers, body: payload });
  const text = await res.text();
  let parsed: unknown = null;
  if (text) {
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = text;
    }
  }
  if (!res.ok) {
    throw new Error(
      `${method} ${path} → ${res.status} ${typeof parsed === 'string' ? parsed : JSON.stringify(parsed)}`,
    );
  }
  return parsed as T;
}

function assertEq<T>(actual: T, expected: T, label: string): void {
  if (JSON.stringify(actual) !== JSON.stringify(expected)) {
    throw new Error(`Assertion failed: ${label}\n  expected: ${JSON.stringify(expected)}\n  actual:   ${JSON.stringify(actual)}`);
  }
}
function assert(cond: unknown, label: string): void {
  if (!cond) throw new Error(`Assertion failed: ${label}`);
}

function ok(msg: string): void {
  console.log(`  ✓ ${msg}`);
}
function header(label: string): void {
  console.log(`\n▶ ${label}`);
}

type User = {
  userId: string;
  phone: string;
  phoneCountryCode: string;
  phoneNational: string;
  businessName: string;
  role: 'client' | 'contractor' | 'admin' | null;
  displayName: string;
  profileComplete: boolean;
  verifiedAt: string | null;
};
type VerifyResp = { token: string; user: User };

async function login(
  phoneCountryCode: string,
  phoneNational: string,
  role: 'client' | 'contractor' | 'admin',
  displayName: string,
): Promise<{ token: string; user: User }> {
  await api('/auth/otp/start', {
    method: 'POST',
    body: { phoneCountryCode, phoneNational },
  });
  const { token, user } = await api<VerifyResp>('/auth/otp/verify', {
    method: 'POST',
    body: { phoneCountryCode, phoneNational, code: '123456' },
  });
  const patched = await api<User>('/auth/me', {
    method: 'PATCH',
    token,
    body: {
      businessName: displayName,
      displayName,
      role,
      profileComplete: true,
    },
  });
  return { token, user: patched };
}

async function phase1(): Promise<void> {
  header('Phase 1 — Auth');
  const health = await api<{ ok: boolean; devOtpBypass: boolean }>('/health');
  assert(health.ok, 'health.ok');
  assert(health.devOtpBypass, 'devOtpBypass=true');
  ok('GET /health');

  const phone = `90${String(Date.now()).slice(-7)}`;
  const { token, user } = await login('+234', phone, 'contractor', 'Smoke Contractor');
  assert(token.length > 50, 'jwt length');
  assertEq(user.role, 'contractor', 'role set');
  assertEq(user.profileComplete, true, 'profileComplete');
  ok('OTP start/verify/PATCH /auth/me');

  const me = await api<User>('/auth/me', { token });
  assertEq(me.userId, user.userId, 'me matches');
  ok('GET /auth/me');
}

async function phase2(): Promise<void> {
  header('Phase 2 — Projects + site updates + uploads');

  const creatorPhone = `90${String(Date.now()).slice(-7)}1`;
  const joinerPhone = `90${String(Date.now()).slice(-7)}2`;
  const creator = await login('+234', creatorPhone, 'contractor', 'Phase2 Creator');
  const joiner = await login('+234', joinerPhone, 'client', 'Phase2 Joiner');

  // Create project
  type Project = {
    id: string;
    title: string;
    joinCode: string;
    members: { userId: string }[];
    location: string;
  };
  const project = await api<Project>('/projects', {
    method: 'POST',
    token: creator.token,
    body: { title: 'Smoke Test Site', location: 'Lagos, NG' },
  });
  assert(/^\d{8}$/.test(project.joinCode), 'joinCode 8 digits');
  assertEq(project.members.length, 1, 'creator is sole member');
  assertEq(project.members[0]?.userId, creator.user.userId, 'creator membership');
  ok(`POST /projects → joinCode ${project.joinCode}`);

  // Joiner joins
  const joined = await api<Project>('/projects/join', {
    method: 'POST',
    token: joiner.token,
    body: { joinCode: project.joinCode },
  });
  assert(joined.members.length === 2, 'two members after join');
  ok('POST /projects/join');

  // Both can see project in list
  const creatorList = await api<Project[]>('/projects', { token: creator.token });
  const joinerList = await api<Project[]>('/projects', { token: joiner.token });
  assert(creatorList.some((p) => p.id === project.id), 'creator sees project');
  assert(joinerList.some((p) => p.id === project.id), 'joiner sees project');
  ok('GET /projects (both members)');

  // Detail
  const detail = await api<Project>(`/projects/${project.id}`, { token: joiner.token });
  assertEq(detail.id, project.id, 'detail by id');
  ok('GET /projects/:id');

  // Presign + upload (local bypass) + create site update
  type Presign = {
    uploadUrl: string;
    key: string;
    publicUrl: string;
    mode: 'r2' | 'local';
    headers: Record<string, string>;
  };
  const presign = await api<Presign>('/uploads/presign', {
    method: 'POST',
    token: creator.token,
    body: { kind: 'site-update', contentType: 'image/jpeg' },
  });
  assertEq(presign.mode, 'local', 'local mode (no R2 creds)');
  ok(`POST /uploads/presign (mode=${presign.mode})`);

  // Fake JPEG bytes — valid PNG/JPEG header isn't required for storage round-trip
  const photoBytes = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46]);
  await fetch(presign.uploadUrl, {
    method: 'PUT',
    headers: { 'content-type': 'image/jpeg' },
    body: new Uint8Array(photoBytes),
  }).then(async (r) => {
    if (!r.ok) throw new Error(`PUT upload → ${r.status}: ${await r.text()}`);
  });
  ok('PUT presigned upload URL (local bypass)');

  const photoRes = await fetch(presign.publicUrl);
  assert(photoRes.ok, 'GET public URL of photo');
  const photoBack = Buffer.from(await photoRes.arrayBuffer());
  assert(photoBack.equals(photoBytes), 'photo bytes round-trip');
  ok('GET /uploads/:key returns bytes');

  type SiteUpdate = {
    id: string;
    projectId: string;
    title: string;
    body: string;
    author: string;
    imageUri?: string;
  };
  const update = await api<SiteUpdate>(`/projects/${project.id}/updates`, {
    method: 'POST',
    token: creator.token,
    body: { title: 'Pour complete', body: 'Cured 24h', imageKey: presign.key },
  });
  assertEq(update.title, 'Pour complete', 'site update title');
  assert(update.imageUri?.endsWith(presign.key), 'site update has image url');
  ok('POST /projects/:id/updates with photo');

  const updates = await api<SiteUpdate[]>(`/projects/${project.id}/updates`, {
    token: joiner.token,
  });
  assert(updates.some((u) => u.id === update.id), 'joiner sees update');
  ok('GET /projects/:id/updates (member)');

  // Conversations
  type Conversation = {
    projectId: string;
    projectTitle: string;
    lastMessage: string;
  };
  const conv = await api<Conversation[]>('/conversations', { token: joiner.token });
  assert(conv.some((c) => c.projectId === project.id), 'project in conversations list');
  ok('GET /conversations');

  // Stash for later phases
  smokeShared.project = project;
  smokeShared.creator = creator;
  smokeShared.joiner = joiner;
}

const smokeShared: {
  project?: { id: string; joinCode: string };
  creator?: { token: string; user: User };
  joiner?: { token: string; user: User };
  admin?: { token: string; user: User };
} = {};

async function phase3(): Promise<void> {
  header('Phase 3 — Chat + Socket.IO');
  const { project, creator, joiner } = smokeShared;
  if (!project || !creator || !joiner) throw new Error('Phase 2 must run first');

  // Send via REST
  type ChatMsg = { id: string; projectId: string; sender: string; text: string; senderId: string };
  const msg = await api<ChatMsg>(`/projects/${project.id}/messages`, {
    method: 'POST',
    token: creator.token,
    body: { text: 'hello from creator' },
  });
  assertEq(msg.text, 'hello from creator', 'message text');
  ok('POST /projects/:id/messages');

  const history = await api<ChatMsg[]>(`/projects/${project.id}/messages`, {
    token: joiner.token,
  });
  assert(history.some((m) => m.id === msg.id), 'joiner sees message');
  ok('GET /projects/:id/messages');

  // Realtime: two sockets
  const sockA = ioClient(BASE, {
    auth: { token: creator.token },
    transports: ['websocket'],
    forceNew: true,
  });
  const sockB = ioClient(BASE, {
    auth: { token: joiner.token },
    transports: ['websocket'],
    forceNew: true,
  });

  await Promise.all([
    new Promise<void>((res, rej) => {
      sockA.once('connect', () => res());
      sockA.once('connect_error', rej);
    }),
    new Promise<void>((res, rej) => {
      sockB.once('connect', () => res());
      sockB.once('connect_error', rej);
    }),
  ]);
  ok('socket A and B connected');

  function joinRoom(socket: Socket): Promise<void> {
    return new Promise<void>((res, rej) => {
      socket.emit('project:join', { projectId: project!.id }, (ack: { ok?: boolean; error?: string }) => {
        if (ack?.ok) res();
        else rej(new Error(ack?.error ?? 'join failed'));
      });
    });
  }
  await Promise.all([joinRoom(sockA), joinRoom(sockB)]);
  ok('project:join (both sockets)');

  const recvMessage = new Promise<ChatMsg>((res) => sockB.once('project:message:new', res));
  sockA.emit('project:message:send', { projectId: project.id, text: 'live ping' });
  const live = (await Promise.race([
    recvMessage,
    sleep(2000).then(() => Promise.reject(new Error('timeout waiting for project:message:new'))),
  ])) as ChatMsg;
  assertEq(live.text, 'live ping', 'live message delivered');
  ok('socket project:message:send → project:message:new');

  // Site-update broadcast via REST
  const recvUpdate = new Promise<{ title: string }>((res) =>
    sockB.once('project:update:new', res),
  );
  await api(`/projects/${project.id}/updates`, {
    method: 'POST',
    token: creator.token,
    body: { title: 'live update', body: 'broadcasting' },
  });
  const liveUpdate = (await Promise.race([
    recvUpdate,
    sleep(2000).then(() => Promise.reject(new Error('timeout waiting for project:update:new'))),
  ])) as { title: string };
  assertEq(liveUpdate.title, 'live update', 'live site update broadcast');
  ok('REST POST /updates → project:update:new');

  sockA.disconnect();
  sockB.disconnect();
}

async function phase4(): Promise<void> {
  header('Phase 4 — Contractor profile + directory');
  const { creator } = smokeShared;
  if (!creator) throw new Error('Phase 2 must run first');

  type ContractorProfile = {
    headline: string;
    bio: string;
    expertise: string[];
    serviceAreas: string[];
    yearsExperience: number;
    portfolioItems: { id: string; title: string; imageUri?: string }[];
    certifications: { name: string }[];
  };

  // Initial GET creates an empty profile if none exists
  const initial = await api<ContractorProfile>('/me/contractor-profile', { token: creator.token });
  assert('headline' in initial, 'initial profile shape');
  ok('GET /me/contractor-profile');

  const updated = await api<ContractorProfile>('/me/contractor-profile', {
    method: 'PATCH',
    token: creator.token,
    body: {
      headline: 'Smoke Headline',
      bio: 'Reliable contractor delivering quality projects nationwide with attention to detail.',
      expertise: ['RCC', 'Finishing'],
      serviceAreas: ['Lagos', 'Abuja'],
      yearsExperience: 9,
      certifications: [{ name: 'COREN', issuer: 'Council', year: '2019' }],
    },
  });
  assertEq(updated.headline, 'Smoke Headline', 'profile headline');
  ok('PATCH /me/contractor-profile');

  type Presign = { uploadUrl: string; key: string; publicUrl: string };
  const presign = await api<Presign>('/uploads/presign', {
    method: 'POST',
    token: creator.token,
    body: { kind: 'portfolio', contentType: 'image/jpeg' },
  });
  await fetch(presign.uploadUrl, {
    method: 'PUT',
    headers: { 'content-type': 'image/jpeg' },
    body: new Uint8Array([0xff, 0xd8, 0xff, 0xe0]),
  });

  type PortfolioItem = { id: string; title: string; imageUri?: string };
  const item = await api<PortfolioItem>('/me/contractor-profile/portfolio', {
    method: 'POST',
    token: creator.token,
    body: {
      title: 'Smoke Project',
      buildingTypeId: 'residential:bungalow',
      location: 'Lagos',
      year: '2026',
      description: 'Demo build for smoke test.',
      imageKey: presign.key,
    },
  });
  assert(item.imageUri?.includes(presign.key) ?? false, 'portfolio item has image');
  ok('POST /me/contractor-profile/portfolio');

  // Directory list
  type DirectoryEntry = { id: string; name: string; verified: boolean };
  const dir = await api<DirectoryEntry[]>('/contractors', { token: creator.token });
  assert(dir.some((c) => c.id === creator.user.userId), 'creator appears in directory');
  ok('GET /contractors');

  const profileByUserId = await api<ContractorProfile & { user: { userId: string } }>(
    `/contractors/${creator.user.userId}`,
    { token: creator.token },
  );
  assertEq(profileByUserId.headline, 'Smoke Headline', 'directory profile detail');
  ok('GET /contractors/:userId');

  await api(`/me/contractor-profile/portfolio/${item.id}`, {
    method: 'DELETE',
    token: creator.token,
  });
  const afterDelete = await api<ContractorProfile>('/me/contractor-profile', { token: creator.token });
  assert(!afterDelete.portfolioItems.some((p) => p.id === item.id), 'portfolio item removed');
  ok('DELETE /me/contractor-profile/portfolio/:itemId');
}

async function phase5(): Promise<void> {
  header('Phase 5 — Admin (verification, inventory, plans)');

  const adminPhone = `90${String(Date.now()).slice(-7)}9`;
  const admin = await login('+234', adminPhone, 'admin', 'Smoke Admin');
  smokeShared.admin = admin;

  type Plan = { id: string; name: string };
  const clientPlans = await api<Plan[]>('/plans/client', { token: admin.token });
  const contractorPlans = await api<Plan[]>('/plans/contractor', { token: admin.token });
  assert(clientPlans.length > 0, 'client plans seeded');
  assert(contractorPlans.length > 0, 'contractor plans seeded');
  ok('GET /plans/client and /plans/contractor');

  // Inventory CRUD
  type InventoryItem = { id: string; name: string; quantity: number; unit: string; status: string };
  const inv = await api<InventoryItem[]>('/inventory', { token: admin.token });
  assert(Array.isArray(inv), 'inventory list');

  const created = await api<InventoryItem>('/inventory', {
    method: 'POST',
    token: admin.token,
    body: { name: 'Smoke Brick', quantity: 100, unit: 'pcs', status: 'In Stock' },
  });
  const patched = await api<InventoryItem>(`/inventory/${created.id}`, {
    method: 'PATCH',
    token: admin.token,
    body: { quantity: 80, status: 'Low' },
  });
  assertEq(patched.quantity, 80, 'inventory PATCH');
  await api(`/inventory/${created.id}`, { method: 'DELETE', token: admin.token });
  ok('Inventory CRUD');

  // Verification: a contractor user submits, admin approves
  const submitterPhone = `90${String(Date.now()).slice(-7)}5`;
  const submitter = await login('+234', submitterPhone, 'contractor', 'Submitter Co');

  type VerificationReq = { id: string; status: 'pending' | 'approved' | 'rejected'; userId: string };
  const submitted = await api<VerificationReq>('/verifications', {
    method: 'POST',
    token: submitter.token,
    body: {},
  });
  assertEq(submitted.status, 'pending', 'request pending');
  ok('POST /verifications');

  const queue = await api<VerificationReq[]>('/verifications?status=pending', {
    token: admin.token,
  });
  assert(queue.some((q) => q.id === submitted.id), 'admin sees queued request');
  ok('GET /verifications?status=pending');

  const approved = await api<VerificationReq>(`/verifications/${submitted.id}`, {
    method: 'PATCH',
    token: admin.token,
    body: { status: 'approved' },
  });
  assertEq(approved.status, 'approved', 'request approved');
  ok('PATCH /verifications/:id');

  const submitterMe = await api<User>('/auth/me', { token: submitter.token });
  assert(submitterMe.verifiedAt !== null, 'verifiedAt populated on user');
  ok('user.verifiedAt updated');
}

async function main(): Promise<void> {
  const phases: Array<[string, () => Promise<void>]> = [
    ['phase1', phase1],
    ['phase2', phase2],
    ['phase3', phase3],
    ['phase4', phase4],
    ['phase5', phase5],
  ];
  const only = process.argv.slice(2);
  const run = only.length ? phases.filter(([k]) => only.includes(k)) : phases;
  for (const [, fn] of run) {
    await fn();
  }
  console.log('\n✅ Smoke test passed');
}

main().catch((err) => {
  console.error('\n❌ Smoke test failed:', err.message);
  process.exit(1);
});
