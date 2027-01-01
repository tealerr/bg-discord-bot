export interface JiraProject {
  id: string;
  key: string;
  name: string;
}

interface JiraProjectSearchResponse {
  values: JiraProject[];
  total: number;
}

interface JiraIssueResponse {
  id: string;
  key: string;
}

export interface JiraCreatedIssue extends JiraIssueResponse {
  url: string;
  project: JiraProject;
}

function getJiraConfig() {
  const baseUrl = process.env.JIRA_BASE_URL?.trim().replace(/\/+$/, '');
  const email = process.env.JIRA_EMAIL?.trim();
  const apiToken = process.env.JIRA_API_TOKEN?.trim();

  if (!baseUrl || !email || !apiToken) {
    throw new Error('ตั้งค่า JIRA_BASE_URL, JIRA_EMAIL และ JIRA_API_TOKEN ในไฟล์ .env ก่อน');
  }

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(baseUrl);
  } catch {
    throw new Error('JIRA_BASE_URL ต้องเป็น URL ของ Jira เช่น https://example.atlassian.net');
  }
  if (parsedUrl.protocol !== 'https:' && parsedUrl.protocol !== 'http:') {
    throw new Error('JIRA_BASE_URL ต้องใช้ HTTP หรือ HTTPS');
  }

  return { baseUrl, email, apiToken };
}

async function jiraRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const { baseUrl, email, apiToken } = getJiraConfig();
  const authorization = Buffer.from(`${email}:${apiToken}`).toString('base64');
  const response = await fetch(`${baseUrl}/rest/api/3${path}`, {
    ...init,
    headers: {
      Accept: 'application/json',
      Authorization: `Basic ${authorization}`,
      ...(init.body ? { 'Content-Type': 'application/json' } : {}),
      ...init.headers,
    },
  });

  const responseText = await response.text();
  let data: unknown;
  try {
    data = responseText ? JSON.parse(responseText) : undefined;
  } catch {
    data = undefined;
  }

  if (!response.ok) {
    const body = data as
      | { errorMessages?: string[]; errors?: Record<string, string>; message?: string }
      | undefined;
    const details = [
      ...(body?.errorMessages ?? []),
      ...Object.values(body?.errors ?? {}),
      ...(body?.message ? [body.message] : []),
    ].filter(Boolean);
    const reason = details.join('; ') || `Jira returned HTTP ${response.status}`;
    throw new Error(`Jira API error: ${reason}`);
  }

  return data as T;
}

export async function getJiraProjects(startAt = 0, maxResults = 25): Promise<{
  projects: JiraProject[];
  total: number;
}> {
  const query = new URLSearchParams({ startAt: String(startAt), maxResults: String(maxResults) });
  const result = await jiraRequest<JiraProjectSearchResponse>(`/project/search?${query}`);
  return { projects: result.values, total: result.total };
}

export async function getJiraProject(projectKey: string): Promise<JiraProject> {
  return jiraRequest<JiraProject>(`/project/${encodeURIComponent(projectKey)}`);
}

export async function createJiraTask(
  project: JiraProject,
  summary: string,
  description: string,
): Promise<JiraCreatedIssue> {
  const { baseUrl } = getJiraConfig();
  const issueType = process.env.JIRA_ISSUE_TYPE?.trim() || 'Task';
  const fields: Record<string, unknown> = {
    project: { key: project.key },
    summary,
    issuetype: { name: issueType },
  };

  if (description.trim()) {
    fields.description = {
      type: 'doc',
      version: 1,
      content: [
        {
          type: 'paragraph',
          content: [{ type: 'text', text: description.trim() }],
        },
      ],
    };
  }

  const result = await jiraRequest<JiraIssueResponse>('/issue', {
    method: 'POST',
    body: JSON.stringify({ fields }),
  });

  return {
    ...result,
    project,
    url: `${baseUrl}/browse/${result.key}`,
  };
}
