import type { Guild, Role } from 'discord.js';

export async function createRole(guild: Guild, name: string, color?: number): Promise<Role> {
  const existing = guild.roles.cache.find((role) => role.name.toLowerCase() === name.toLowerCase());
  if (existing) throw new Error(`Role **${existing.name}** already exists.`);
  return guild.roles.create({
    name,
    ...(color === undefined ? {} : { color }),
    reason: 'Created by /roles',
  });
}

export async function deleteRole(guild: Guild, name: string): Promise<Role> {
  const role = guild.roles.cache.find((item) => item.name.toLowerCase() === name.toLowerCase());
  if (!role) throw new Error(`Role **${name}** was not found.`);
  if (role.managed || role.id === guild.id)
    throw new Error('This managed or everyone role cannot be deleted.');
  await role.delete('Deleted by /roles');
  return role;
}

export async function createWorkspaceRoles(
  guild: Guild,
  roleNames: string[],
): Promise<Map<string, Role>> {
  const roleMap = new Map<string, Role>();

  for (const roleName of roleNames) {
    let role = guild.roles.cache.find((r) => r.name === roleName);

    if (!role) {
      role = await guild.roles.create({
        name: roleName,
        mentionable: false,
      });

      console.log(`Created role: ${roleName}`);
    }

    roleMap.set(roleName, role);
  }

  return roleMap;
}
