import type { Guild, Role } from 'discord.js';
import type { WorkspaceRoleConfig } from '../types.js';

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
  roleConfigs: (string | WorkspaceRoleConfig)[],
): Promise<Map<string, Role>> {
  const roleMap = new Map<string, Role>();

  for (const roleConfig of roleConfigs) {
    const config = typeof roleConfig === 'string' ? { name: roleConfig } : roleConfig;
    const validNames = [config.name, ...(config.previousNames ?? [])];
    const existing = guild.roles.cache.find((role) => validNames.includes(role.name));
    const editOptions = {
      name: config.name,
      ...(config.color === undefined ? {} : { color: config.color }),
      ...(config.hoist === undefined ? {} : { hoist: config.hoist }),
      ...(config.mentionable === undefined ? {} : { mentionable: config.mentionable }),
      ...(config.permissions === undefined ? {} : { permissions: config.permissions }),
    };

    const role = existing
      ? await existing.edit(editOptions)
      : await guild.roles.create({ ...editOptions, reason: 'Created by the workspace setup command' });

    if (!existing) console.log(`Created role: ${config.name}`);
    else if (existing.name !== config.name) console.log(`Renamed role: ${existing.name} -> ${config.name}`);

    roleMap.set(config.name, role);
  }

  return roleMap;
}
