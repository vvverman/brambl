import type { BetterAuthPlugin } from "better-auth";
import { generateUsername } from "./generate-username";
import prisma from "./prisma";

export const usernameAutoGenerator = (): BetterAuthPlugin => {
  return {
    id: "username-auto-generator",
    hooks: {
      user: {
        create: {
          async before(user) {
            console.log("USER.CREATE.BEFORE", user);
            if (!user.username && (user.email || user.name)) {
              const username = generateUsername(user.name, user.email);
              console.log(`✅ Generating username: ${username}`);
              return {
                data: {
                  ...user,
                  username,
                  displayName: user.displayName || user.name || username,
                },
              };
            }
            return { data: user };
          },
        },
      },
    },
  };
};
