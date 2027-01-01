import {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  EmbedBuilder,
  ModalBuilder,
  PermissionFlagsBits,
  SlashCommandBuilder,
  StringSelectMenuBuilder,
  TextInputBuilder,
  TextInputStyle,
  type Interaction,
} from 'discord.js';
import {
  createJiraTask,
  getJiraProject,
  getJiraProjects,
  type JiraProject,
} from '../services/jira.service.js';
import type { Command } from '../types.js';

const pageSize = 25;
const customIdPrefix = 'jira-task';

function createProjectComponents(
  projects: JiraProject[],
  total: number,
  page: number,
  ownerId: string,
) {
  const select = new StringSelectMenuBuilder()
    .setCustomId(`${customIdPrefix}:project:${ownerId}`)
    .setPlaceholder('เลือก Jira project')
    .setMinValues(1)
    .setMaxValues(1)
    .addOptions(
      projects.map((project) => ({
        label: project.name.slice(0, 100),
        description: `Project key: ${project.key}`.slice(0, 100),
        value: project.key,
      })),
    );
  const rows: (ActionRowBuilder<StringSelectMenuBuilder> | ActionRowBuilder<ButtonBuilder>)[] = [
    new ActionRowBuilder<StringSelectMenuBuilder>().addComponents(select),
  ];

  if (total > pageSize) {
    const previous = new ButtonBuilder()
      .setCustomId(`${customIdPrefix}:page:${ownerId}:${page - 1}`)
      .setLabel('ก่อนหน้า')
      .setStyle(ButtonStyle.Secondary)
      .setDisabled(page === 0);
    const next = new ButtonBuilder()
      .setCustomId(`${customIdPrefix}:page:${ownerId}:${page + 1}`)
      .setLabel('ถัดไป')
      .setStyle(ButtonStyle.Secondary)
      .setDisabled((page + 1) * pageSize >= total);
    rows.push(new ActionRowBuilder<ButtonBuilder>().addComponents(previous, next));
  }

  return rows;
}

const command: Command = {
  data: new SlashCommandBuilder()
    .setName('jira-task')
    .setDescription('สร้าง task ใน Jira ผ่านแบบฟอร์มส่วนตัว')
    .setDefaultMemberPermissions(PermissionFlagsBits.SendMessages),
  async execute(interaction) {
    if (!interaction.guild || !interaction.channel?.isTextBased()) {
      await interaction.reply({
        content: 'ใช้คำสั่งนี้ได้ในห้องข้อความของเซิร์ฟเวอร์เท่านั้น',
        ephemeral: true,
      });
      return;
    }

    await interaction.deferReply({ ephemeral: true });
    const { projects, total } = await getJiraProjects(0, pageSize);
    if (projects.length === 0) {
      await interaction.editReply({ content: 'ไม่พบ Jira project ที่บัญชีนี้เข้าถึงได้' });
      return;
    }

    await interaction.editReply({
      content: 'เลือก Jira project ที่ต้องการสร้าง task (ขั้นตอนนี้เห็นเฉพาะคุณ)',
      components: createProjectComponents(projects, total, 0, interaction.user.id),
    });
  },
};

function createTaskModal(ownerId: string, projectKey: string): ModalBuilder {
  const title = new TextInputBuilder()
    .setCustomId('summary')
    .setLabel('ชื่องาน')
    .setStyle(TextInputStyle.Short)
    .setMinLength(1)
    .setMaxLength(255)
    .setRequired(true);
  const description = new TextInputBuilder()
    .setCustomId('description')
    .setLabel('รายละเอียด')
    .setStyle(TextInputStyle.Paragraph)
    .setMaxLength(4000)
    .setRequired(false);

  return new ModalBuilder()
    .setCustomId(`${customIdPrefix}:submit:${ownerId}:${projectKey}`)
    .setTitle('สร้าง Jira task')
    .addComponents(
      new ActionRowBuilder<TextInputBuilder>().addComponents(title),
      new ActionRowBuilder<TextInputBuilder>().addComponents(description),
    );
}

function parseJiraTaskId(customId: string): string[] {
  return customId.split(':');
}

export async function handleJiraTaskInteraction(interaction: Interaction): Promise<boolean> {
  if (interaction.isStringSelectMenu() && interaction.customId.startsWith(`${customIdPrefix}:`)) {
    const [, action, ownerId] = parseJiraTaskId(interaction.customId);
    if (action !== 'project') return false;
    if (interaction.user.id !== ownerId) {
      await interaction.reply({ content: 'เมนูนี้เป็นของผู้ใช้ที่เริ่มคำสั่ง', ephemeral: true });
      return true;
    }

    await interaction.showModal(createTaskModal(ownerId, interaction.values[0]));
    return true;
  }

  if (interaction.isButton() && interaction.customId.startsWith(`${customIdPrefix}:page:`)) {
    const [, , ownerId, pageString] = parseJiraTaskId(interaction.customId);
    if (interaction.user.id !== ownerId) {
      await interaction.reply({ content: 'เมนูนี้เป็นของผู้ใช้ที่เริ่มคำสั่ง', ephemeral: true });
      return true;
    }

    const page = Number.parseInt(pageString, 10);
    if (!Number.isInteger(page) || page < 0) {
      await interaction.reply({ content: 'หน้ารายการ project ไม่ถูกต้อง', ephemeral: true });
      return true;
    }

    await interaction.deferUpdate();
    const { projects, total } = await getJiraProjects(page * pageSize, pageSize);
    await interaction.editReply({
      content: 'เลือก Jira project ที่ต้องการสร้าง task (ขั้นตอนนี้เห็นเฉพาะคุณ)',
      components: createProjectComponents(projects, total, page, ownerId),
    });
    return true;
  }

  if (interaction.isModalSubmit() && interaction.customId.startsWith(`${customIdPrefix}:submit:`)) {
    const [, , ownerId, projectKey] = parseJiraTaskId(interaction.customId);
    if (interaction.user.id !== ownerId) {
      await interaction.reply({ content: 'ฟอร์มนี้เป็นของผู้ใช้ที่เริ่มคำสั่ง', ephemeral: true });
      return true;
    }

    const summary = interaction.fields.getTextInputValue('summary').trim();
    const description = interaction.fields.getTextInputValue('description').trim();
    if (!summary) {
      await interaction.reply({ content: 'กรุณาระบุชื่องาน', ephemeral: true });
      return true;
    }
    await interaction.deferReply({ ephemeral: true });

    const project = await getJiraProject(projectKey);
    const issue = await createJiraTask(project, summary, description);
    const announcement = new EmbedBuilder()
      .setColor(0x0052cc)
      .setTitle(`${issue.key}: ${summary}`.slice(0, 256))
      .setURL(issue.url)
      .setDescription(description || 'ไม่มีรายละเอียดเพิ่มเติม')
      .addFields(
        {
          name: 'Jira project',
          value: `${issue.project.name} (${issue.project.key})`,
          inline: true,
        },
        { name: 'สร้างโดย', value: `<@${interaction.user.id}>`, inline: true },
      )
      .setFooter({ text: 'เปิดดู task ใน Jira' });

    let announcementSent = true;
    try {
      const channel = interaction.channel;
      if (!channel?.isTextBased() || !('send' in channel)) {
        throw new Error('Original channel is not text based');
      }
      await channel.send({
        embeds: [announcement],
        allowedMentions: { users: [interaction.user.id] },
      });
    } catch (error) {
      announcementSent = false;
      console.error('Jira issue was created, but Discord announcement failed:', error);
    }

    await interaction.editReply(
      announcementSent
        ? `สร้าง Jira task สำเร็จ: [${issue.key}](${issue.url}) และโพสต์สรุปลง channel แล้ว`
        : `สร้าง Jira task สำเร็จ: [${issue.key}](${issue.url}) แต่ส่งข้อความลง channel ไม่สำเร็จ ตรวจสิทธิ์ Send Messages และ Embed Links ของบอท`,
    );
    return true;
  }

  return false;
}

export default command;
