import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(httpServer: Server, app: Express): Promise<Server> {
  app.post(api.users.create.path, async (req, res) => {
    try {
      const input = api.users.create.input.parse(req.body);
      const existingUser = await storage.getUser(input.id);
      if (existingUser) {
         return res.status(200).json(existingUser);
      }
      const user = await storage.createUser(input);
      res.status(201).json(user);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.put(api.users.update.path, async (req, res) => {
    try {
      const input = api.users.update.input.parse(req.body);
      const user = await storage.updateUser(req.params.id, input);
      res.json(user);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(404).json({ message: "Not found" });
    }
  });

  app.get(api.users.get.path, async (req, res) => {
    const user = await storage.getUser(req.params.id);
    if (!user) return res.status(404).json({ message: "Not found" });
    res.json(user);
  });

  app.post(api.friends.add.path, async (req, res) => {
    try {
      const input = api.friends.add.input.parse(req.body);
      
      const friendUser = await storage.getUser(input.friendId);
      if (!friendUser) {
        return res.status(400).json({ message: "معرف الصديق غير موجود" }); // Friend ID not found
      }

      const friend = await storage.addFriend(input);
      res.status(201).json(friend);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.get(api.friends.list.path, async (req, res) => {
    const friends = await storage.getFriends(req.params.userId);
    res.json(friends);
  });

  app.post(api.messages.send.path, async (req, res) => {
    try {
      const input = api.messages.send.input.parse(req.body);
      const msg = await storage.sendMessage(input);
      res.status(201).json(msg);
    } catch (err) {
      res.status(400).json({ message: "Invalid input" });
    }
  });

  app.get(api.messages.list.path, async (req, res) => {
    const msgs = await storage.getMessages(req.params.userId, req.params.friendId);
    res.json(msgs);
  });

  return httpServer;
}
