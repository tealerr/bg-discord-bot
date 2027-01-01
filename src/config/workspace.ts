import { afkCategory } from './categories/afk.js';
import { cloudInfrastructureCategory } from './categories/cloud-infrastructure.js';
import { clientUpdatesCategory } from './categories/client-updates.js';
import { devSecOpsCategory } from './categories/devsecops.js';
import { digitalOperationCategory } from './categories/digital-operation.js';
import { financeAdminCategory } from './categories/finance-admin.js';
import { generalCategory } from './categories/general.js';
import { managementCategory } from './categories/management.js';
import { openCasesCategory } from './categories/open-cases.js';
import { platformAiCategory } from './categories/platform-ai.js';
import { salesMarketingCategory } from './categories/sales-marketing.js';
import { solutionArchitectCategory } from './categories/solution-architect.js';
import { supportCategory } from './categories/support.js';
import { workspaceRoles } from './roles.js';

export const workspaceConfig = {
  roles: workspaceRoles,
  categories: [
    afkCategory,
    generalCategory,
    supportCategory,
    openCasesCategory,
    clientUpdatesCategory,
    devSecOpsCategory,
    cloudInfrastructureCategory,
    digitalOperationCategory,
    financeAdminCategory,
    managementCategory,
    platformAiCategory,
    salesMarketingCategory,
    solutionArchitectCategory,
  ],
};
