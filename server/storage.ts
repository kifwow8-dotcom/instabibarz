import { db } from "./db";
import { users, friends, messages, type InsertUser, type InsertFriend, type InsertMessage, type User, type Friend, type Message } from "@shared/schema";
import { eq, or, and } from "drizzle-orm";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, user: Partial<InsertUser>): Promise<User>;
  addFriend(friend: InsertFriend): Promise<Friend>;
  getFriends(userId: string): Promise<User[]>;
  sendMessage(message: InsertMessage): Promise<Message>;
  getMessages(userId: string, friendId: string): Promise<Message[]>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async updateUser(id: string, updates: Partial<InsertUser>): Promise<User> {
    const [user] = await db.update(users).set(updates).where(eq(users.id, id)).returning();
    return user;
  }

  async addFriend(insertFriend: InsertFriend): Promise<Friend> {
    const [friend] = await db.insert(friends).values(insertFriend).returning();
    // Also add reverse friend connection to make it two-way
    await db.insert(friends).values({
      userId: insertFriend.friendId,
      friendId: insertFriend.userId
    }).onConflictDoNothing();
    return friend;
  }

  async getFriends(userId: string): Promise<User[]> {
    const friendRecords = await db.select().from(friends).where(eq(friends.userId, userId));
    if (friendRecords.length === 0) return [];
    
    const friendIds = friendRecords.map(f => f.friendId);
    const result = await db.select().from(users).where((users, { inArray }) => inArray(users.id, friendIds));
    return result;
  }

  async sendMessage(insertMessage: InsertMessage): Promise<Message> {
    const [message] = await db.insert(messages).values(insertMessage).returning();
    return message;
  }

  async getMessages(userId: string, friendId: string): Promise<Message[]> {
    return await db.select().from(messages).where(
      or(
        and(eq(messages.senderId, userId), eq(messages.receiverId, friendId)),
        and(eq(messages.senderId, friendId), eq(messages.receiverId, userId))
      )
    ).orderBy(messages.createdAt);
  }
}

export const storage = new DatabaseStorage();
