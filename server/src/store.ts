import { nanoid } from 'nanoid';
import type { AiUsage, List, Session, Task, User } from './types';

/** 进程内存储 — v0.1 演示用；后续替换为 PostgreSQL */
class MemoryStore {
  users = new Map<string, User>();
  usersByPhone = new Map<string, string>();
  sessions = new Map<string, Session>();
  tasks = new Map<string, Task>();
  lists = new Map<string, List>();
  aiUsage = new Map<string, AiUsage>(); // key userId:day
  otps = new Map<string, { code: string; expiresAt: number }>();

  constructor() {
    // seed admin
    const adminId = 'user_admin';
    this.users.set(adminId, {
      id: adminId,
      phone: '13800000000',
      createdAt: new Date().toISOString(),
      isPro: true,
      proExpiresAt: null,
      role: 'admin',
    });
    this.usersByPhone.set('13800000000', adminId);
  }

  createUser(phone: string): User {
    const id = `user_${nanoid(10)}`;
    const user: User = {
      id,
      phone,
      createdAt: new Date().toISOString(),
      isPro: false,
      proExpiresAt: null,
      role: 'user',
    };
    this.users.set(id, user);
    this.usersByPhone.set(phone, id);
    // default inbox
    const listId = `list_${nanoid(8)}`;
    this.lists.set(listId, {
      id: listId,
      userId: id,
      name: '收集箱',
      color: '#6B7280',
      updatedAt: new Date().toISOString(),
    });
    return user;
  }

  ensureInbox(userId: string): List {
    for (const list of this.lists.values()) {
      if (list.userId === userId && list.name === '收集箱') return list;
    }
    const list: List = {
      id: `list_${nanoid(8)}`,
      userId,
      name: '收集箱',
      color: '#6B7280',
      updatedAt: new Date().toISOString(),
    };
    this.lists.set(list.id, list);
    return list;
  }
}

export const store = new MemoryStore();
