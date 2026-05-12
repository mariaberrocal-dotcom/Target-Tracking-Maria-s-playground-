import { Fragment, useMemo, useState, type ComponentType } from "react";
import {
  BriefcaseBusiness,
  Building2,
  ChevronRight,
  Check,
  CircleHelp,
  DollarSign,
  Download,
  Eye,
  Globe2,
  ListFilter,
  Plus,
  Play,
  Search,
  Settings2,
  Target,
  Upload,
  Users,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

type TeamTab = "users" | "roles" | "permissions";
type TeamSheet = "create-role" | "invite-user" | "create-teams3-role" | null;
type SettingsSection = "team-management" | "teams-2" | "teams-3";
type Team3Tab = "overview" | "permission-details" | "users-assigned";

const mockSiteGroups = [
  "Argentina country group",
  "Brazil south region",
  "North America bottling",
];

const mockSites = [
  "Ahmedabad",
  "Albertville",
  "Alexandria",
  "Alto Tietê",
  "Porto Alegre",
  "QESH Plant 01",
];

type SettingsNavGroup = {
  title: string;
  items: Array<{
    label: string;
    active?: boolean;
    trailingHelp?: boolean;
  }>;
};

type PermissionSection = {
  title: string;
  icon: ComponentType<{ className?: string }>;
  variant?: "rules" | "features";
  rows: Array<{
    action: string;
    owner: boolean;
    manage: boolean;
    edit: boolean;
    audit: boolean;
    view: boolean;
    companyOwnerLabel?: string;
    canManageLabel?: string;
    canEditLabel?: string;
    canAuditLabel?: string;
    canViewLabel?: string;
  }>;
};

const settingsNav: SettingsNavGroup[] = [
  {
    title: "User profile",
    items: [{ label: "User Info" }],
  },
  {
    title: "Company profile",
    items: [
      { label: "Company Info" },
      { label: "Sites", trailingHelp: true },
      { label: "Team management" },
      { label: "Teams 2" },
      { label: "Teams 3" },
      { label: "Sharepoint" },
    ],
  },
  {
    title: "Platform preferences",
    items: [
      { label: "Custom Feature Names" },
      { label: "Overview" },
      { label: "Risk Frameworks" },
      { label: "Site Prioritization Settings" },
      { label: "Reputational Engine" },
    ],
  },
  {
    title: "Report",
    items: [{ label: "Reporting Requirements" }],
  },
];

const permissionSections: PermissionSection[] = [
  {
    title: "Team management",
    icon: Users,
    variant: "features",
    rows: [
      { action: "Create, edit, and delete roles", owner: true, manage: true, edit: false, audit: false, view: false },
      { action: "Configure role-level Target Tracking access profiles", owner: true, manage: true, edit: false, audit: false, view: false },
      { action: "Assign users to roles and scopes", owner: true, manage: true, edit: false, audit: false, view: false },
      { action: "Invite new users", owner: true, manage: true, edit: false, audit: false, view: false },
    ],
  },
  {
    title: "Company Info",
    icon: Building2,
    variant: "features",
    rows: [
      { action: "Edit company info", owner: true, manage: false, edit: false, audit: false, view: false },
      { action: "View company info", owner: true, manage: true, edit: true, audit: true, view: true },
    ],
  },
  {
    title: "Overview and prioritization settings",
    icon: ListFilter,
    variant: "features",
    rows: [
      { action: "Edit overview configurations", owner: true, manage: false, edit: false, audit: false, view: false },
      { action: "Publish site prioritization changes", owner: true, manage: true, edit: true, audit: false, view: false },
      { action: "Edit tag visibility and prioritization settings", owner: true, manage: true, edit: true, audit: false, view: false },
    ],
  },
  {
    title: "Target Tracking",
    icon: Target,
    variant: "features",
    rows: [
      { action: "View targets, scenarios, and current situation in visible scope", owner: true, manage: true, edit: true, audit: true, view: true },
      { action: "Create and edit targets and scenarios in assigned edit scope", owner: true, manage: true, edit: true, audit: false, view: false },
      { action: "Delete targets and scenarios in assigned edit scope", owner: true, manage: true, edit: true, audit: false, view: false },
      { action: "Edit yearly targets, baseline, target path, and live-linked scenarios", owner: true, manage: true, edit: true, audit: false, view: false },
      { action: "Change Target Tracking settings and company configuration", owner: true, manage: true, edit: false, audit: false, view: false },
    ],
  },
  {
    title: "Project Explorer and cross-site visibility",
    icon: Globe2,
    variant: "features",
    rows: [
      { action: "View company-wide target and project rollups beyond assigned edit scope", owner: true, manage: true, edit: true, audit: true, view: true },
      { action: "Attach and detach projects within assigned edit scope", owner: true, manage: true, edit: true, audit: false, view: false },
      { action: "Allow scoped editors to view ALL while editing assigned sites only", owner: true, manage: true, edit: false, audit: false, view: false },
    ],
  },
  {
    title: "Financial data and exports",
    icon: DollarSign,
    variant: "features",
    rows: [
      { action: "View CapEx, OpEx, NPV, payback, and cost-per-unit data", owner: true, manage: true, edit: false, audit: true, view: false },
      { action: "Edit financial assumptions inside targets and scenarios", owner: true, manage: true, edit: true, audit: false, view: false },
      { action: "Export Target Tracking financial tables and charts", owner: true, manage: true, edit: true, audit: true, view: false },
    ],
  },
  {
    title: "Global platform settings",
    icon: Settings2,
    variant: "features",
    rows: [
      { action: "Edit company-wide platform settings", owner: true, manage: true, edit: false, audit: false, view: false },
      { action: "Audit cross-feature access configuration", owner: true, manage: true, edit: false, audit: true, view: false },
    ],
  },
];

function PermissionDot({ allowed }: { allowed: boolean }) {
  return (
    <div className="mx-auto flex items-center justify-center">
      {allowed ? (
        <Check className="h-5 w-5 text-[#18bf63]" strokeWidth={2.4} />
      ) : (
        <X className="h-5 w-5 text-[#ff7667]" strokeWidth={2.4} />
      )}
    </div>
  );
}

function InfoHeader({ label }: { label: string }) {
  return (
    <div className="flex items-center justify-center gap-1.5 text-[14px] font-semibold text-[#111827]">
      <span>{label}</span>
      <CircleHelp className="h-4 w-4 text-[#111827]" strokeWidth={1.9} />
    </div>
  );
}

function EmptyTable({
  headers,
  title,
  description,
}: {
  headers: string[];
  title: string;
  description: string;
}) {
  return (
    <div className="overflow-hidden rounded-[14px] border border-[#edf1f7] bg-white">
      <Table className="text-[14px]">
        <TableHeader className="bg-[#f7f9fc]">
          <TableRow className="border-[#edf1f7] hover:bg-transparent">
            {headers.map((header, index) => (
              <TableHead
                key={header}
                className={cn(
                  "h-[52px] border-r border-[#edf1f7] px-6 text-[14px] font-semibold text-[#4b5563] last:border-r-0",
                  index === 0 ? "w-[52px] px-4" : "",
                )}
              >
                {index === 0 ? <Checkbox checked={false} /> : header}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow className="hover:bg-transparent">
            <TableCell colSpan={headers.length} className="px-6 py-16 text-center">
              <div className="mx-auto max-w-[420px]">
                <h4 className="text-[16px] font-semibold text-[#1f2937]">{title}</h4>
                <p className="mt-2 text-[14px] leading-7 text-[#6b7280]">{description}</p>
              </div>
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>
  );
}

function PolicyChip({
  label,
}: {
  label: string;
}) {
  return (
    <span className="inline-flex text-[14px] font-medium text-[#225f78]">
      {label}
    </span>
  );
}

function InfoPanel({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-[14px] border border-[#e5edf5] bg-[#f8fbfd] p-4">
      <div className="text-[14px] font-semibold text-[#1f2937]">{title}</div>
      <p className="mt-1 text-[14px] leading-6 text-[#6b7280]">{description}</p>
    </div>
  );
}

const ttPolicyRows: Array<{
  rule: string;
  companyOwner: string;
  canManage: string;
  canEdit: string;
  canAudit: string;
  canView: string;
}> = [
  {
    rule: "Cross-site visibility",
    companyOwner: "Can view all sites",
    canManage: "Can view all sites",
    canEdit: "Can view all sites",
    canAudit: "Can view all sites",
    canView: "Can view all sites",
  },
  {
    rule: "Edit scope policy",
    companyOwner: "Can edit any site",
    canManage: "Can edit only sites they are assigned to",
    canEdit: "Can edit only sites they are assigned to",
    canAudit: "Cannot edit",
    canView: "Cannot edit",
  },
  {
    rule: "Financial data visibility",
    companyOwner: "Can view all financial data",
    canManage: "Can view financial data for their sites",
    canEdit: "Can view financial data for their sites",
    canAudit: "Can view financial data for their sites",
    canView: "No financial data",
  },
];

const companyRulesSection: PermissionSection = {
  title: "Company-wide rules",
  icon: Settings2,
  variant: "rules",
  rows: ttPolicyRows.map((row) => ({
    action: row.rule,
    owner: true,
    manage: true,
    edit: true,
    audit: true,
    view: true,
    companyOwnerLabel: row.companyOwner,
    canManageLabel: row.canManage,
    canEditLabel: row.canEdit,
    canAuditLabel: row.canAudit,
    canViewLabel: row.canView,
  })),
};

const mergedPermissionSections: PermissionSection[] = [companyRulesSection, ...permissionSections];

const teams2UserRows = [
  {
    user: "Central QESH",
    role: "Company owner",
    assignedScope: "All sites",
    featureProfile: "All features inherit the role defaults",
    financials: "All financial data",
  },
  {
    user: "E-Lead Argentina",
    role: "Can edit",
    assignedScope: "Argentina country group",
    featureProfile: "Respond features can view all sites, edit assigned sites",
    financials: "Assigned sites only",
  },
  {
    user: "Env. Manager Porto Alegre",
    role: "Can edit",
    assignedScope: "Porto Alegre",
    featureProfile: "Water and Energy Targets can view all sites, edit assigned sites",
    financials: "Assigned sites only",
  },
  {
    user: "Cross-Func. Regional",
    role: "Can view",
    assignedScope: "Brazil south region",
    featureProfile: "All features inherit the role defaults",
    financials: "Hidden",
  },
];

const teams2RoleRows = [
  {
    role: "Cross-functional viewer",
    permission: "Can view",
    defaultScope: "Assigned sites or groups",
    accessProfile: "Read-only everywhere",
    useCase: "Regional or country observers",
  },
  {
    role: "Scoped editor",
    permission: "Can edit",
    defaultScope: "Assigned sites or groups",
    accessProfile: "Respond features view all, edit assigned",
    useCase: "Site or country operators",
  },
  {
    role: "Scoped manager",
    permission: "Can manage",
    defaultScope: "Assigned sites or groups",
    accessProfile: "Respond features view all, edit assigned",
    useCase: "Country leads and program leads",
  },
  {
    role: "Company owner",
    permission: "Company owner",
    defaultScope: "All sites",
    accessProfile: "Full company access",
    useCase: "Central ownership",
  },
];

const teams2Rules = [
  {
    rule: "Base role capability",
    meaning: "Roles define the maximum action level across the platform: Company owner, Can manage, Can edit, Can audit, or Can view.",
  },
  {
    rule: "Assigned scope",
    meaning: "Users are assigned sites, site groups, or all sites once. That assignment applies to all features by default.",
  },
  {
    rule: "Feature access profile",
    meaning: "A role can optionally carry a feature-specific profile when one feature needs different visibility, edit, or financial rules than the role default.",
  },
  {
    rule: "Financial data",
    meaning: "Financial visibility is configured separately from operational visibility, so seeing a site does not automatically reveal financials.",
  },
];

const teams2ProfileRows = [
  {
    profile: "Inherit role defaults",
    appliesTo: "Any feature",
    visibility: "Uses the role and assigned scope as-is",
    editing: "Uses the role and assigned scope as-is",
    financials: "Uses the role financial setting",
  },
  {
    profile: "View all, edit assigned",
    appliesTo: "Water Targets, Energy Targets, Project Explorer",
    visibility: "Can view all company sites",
    editing: "Can edit only assigned sites or groups",
    financials: "Assigned sites only",
  },
  {
    profile: "Read-only across company",
    appliesTo: "Any feature",
    visibility: "Can view all company sites",
    editing: "No editing, even if the role can edit elsewhere",
    financials: "Hidden or assigned sites only",
  },
  {
    profile: "Financials hidden",
    appliesTo: "Any feature with financial data",
    visibility: "Uses the role scope",
    editing: "Uses the role capability",
    financials: "No financial fields visible",
  },
];

const teams3RoleCards = [
  {
    role: "Company owner",
    description: "Full company control across users, settings, and feature configuration.",
    assignedUsers: 2,
    defaultScope: "All sites",
  },
  {
    role: "Can manage",
    description: "Manage workflows and configure selected features, with scoped editing where needed.",
    assignedUsers: 6,
    defaultScope: "Assigned sites or groups",
  },
  {
    role: "Can edit",
    description: "Create and edit data in the assigned scope without changing company-wide settings.",
    assignedUsers: 18,
    defaultScope: "Assigned sites or groups",
  },
  {
    role: "Can audit",
    description: "Review and verify data broadly without making changes.",
    assignedUsers: 4,
    defaultScope: "Assigned sites or groups",
  },
  {
    role: "Can view",
    description: "Read-only access for collaborators who only need visibility.",
    assignedUsers: 12,
    defaultScope: "Assigned sites or groups",
  },
];

type Teams3AccessValue =
  | "manage"
  | "edit"
  | "edit-assigned"
  | "view-only"
  | "view-all"
  | "partial"
  | "no-access";

const teams3AccessOptionLabels: Record<Teams3AccessValue, string> = {
  manage: "Manage",
  edit: "Edit",
  "edit-assigned": "Edit assigned",
  "view-only": "View only",
  "view-all": "View all",
  partial: "Partial access",
  "no-access": "No access",
};

function getTeams3PermissionOptions(action: string): Teams3AccessValue[] {
  if (action === "Manage roles and user assignments" || action === "Configure company-wide access rules") {
    return ["no-access", "manage"];
  }
  if (action === "View Targets and scenarios") {
    return ["no-access", "view-only", "view-all"];
  }
  if (action === "Edit Targets in assigned scope" || action === "Attach projects in assigned scope") {
    return ["no-access", "edit-assigned", "edit"];
  }
  if (action === "View financial data") {
    return ["no-access", "partial", "view-all"];
  }
  if (action === "View company rollups beyond assigned scope") {
    return ["no-access", "view-only", "view-all"];
  }
  return ["no-access", "view-only"];
}

const teams3PermissionMatrix = [
  {
    section: "Platform",
    rows: [
      {
        action: "Manage roles and user assignments",
        owner: "manage",
        manage: "manage",
        edit: "no-access",
        audit: "no-access",
        view: "no-access",
      },
      {
        action: "Configure company-wide access rules",
        owner: "manage",
        manage: "manage",
        edit: "no-access",
        audit: "no-access",
        view: "no-access",
      },
    ],
  },
  {
    section: "Respond",
    rows: [
      {
        action: "View Targets and scenarios",
        owner: "view-all",
        manage: "view-all",
        edit: "view-all",
        audit: "view-all",
        view: "view-only",
      },
      {
        action: "Edit Targets in assigned scope",
        owner: "edit",
        manage: "edit-assigned",
        edit: "edit-assigned",
        audit: "no-access",
        view: "no-access",
      },
      {
        action: "View financial data",
        owner: "view-all",
        manage: "partial",
        edit: "partial",
        audit: "partial",
        view: "no-access",
      },
    ],
  },
  {
    section: "Cross-site visibility",
    rows: [
      {
        action: "View company rollups beyond assigned scope",
        owner: "view-all",
        manage: "view-all",
        edit: "view-all",
        audit: "view-all",
        view: "view-only",
      },
      {
        action: "Attach projects in assigned scope",
        owner: "edit",
        manage: "edit-assigned",
        edit: "edit-assigned",
        audit: "no-access",
        view: "no-access",
      },
    ],
  },
];

function getDefaultTeams3RolePermissionDraft(): Record<string, Teams3AccessValue> {
  return Object.fromEntries(
    teams3PermissionMatrix.flatMap((section) =>
      section.rows.map((row) => [`${section.section}::${row.action}`, "no-access" as Teams3AccessValue]),
    ),
  );
}

function describeTeams3Access(value: Teams3AccessValue, context: "view" | "edit" | "financial" | "manage") {
  if (context === "manage") {
    return value === "manage" ? "can manage it" : "does not have access";
  }
  if (context === "view") {
    if (value === "view-all") return "can view all company data";
    if (value === "view-only") return "can view only the data visible through its assigned scope";
    return "cannot view it";
  }
  if (context === "edit") {
    if (value === "edit") return "can edit across all visible sites";
    if (value === "edit-assigned") return "can edit only in assigned sites or site groups";
    return "cannot edit it";
  }
  if (value === "view-all") return "can view all financial data";
  if (value === "partial") return "can view financial data only for assigned sites";
  return "cannot view financial data";
}

const teams3UsersAssigned = [
  {
    name: "Matias De Santi",
    email: "matias.desanti@waterplan.com",
    role: "Company owner",
    scope: "All sites",
  },
  {
    name: "Paula Gomez",
    email: "paula.gomez@waterplan.com",
    role: "Can edit",
    scope: "Porto Alegre",
  },
  {
    name: "Cami QESH Argentina",
    email: "cami.qesh@waterplan.com",
    role: "Can manage",
    scope: "Argentina country group",
  },
  {
    name: "Nicolas Cunningham",
    email: "nicolas.cunningham@waterplan.com",
    role: "Can audit",
    scope: "Brazil south region",
  },
  {
    name: "Jose Ignacio Galindo",
    email: "jose@waterplan.com",
    role: "Can view",
    scope: "Assigned sites",
  },
];

function Teams3AccessLabel({ value }: { value: Teams3AccessValue }) {
  const config: Record<Teams3AccessValue, { label: string; tone: string; icon: "check" | "eye" | "x" }> = {
    manage: { label: "Manage", tone: "text-[#15803d]", icon: "check" },
    edit: { label: "Edit", tone: "text-[#15803d]", icon: "check" },
    "edit-assigned": { label: "Edit assigned", tone: "text-[#15803d]", icon: "check" },
    "view-only": { label: "View only", tone: "text-[#6b7280]", icon: "eye" },
    "view-all": { label: "View all", tone: "text-[#6b7280]", icon: "eye" },
    partial: { label: "Partial access", tone: "text-[#b45309]", icon: "eye" },
    "no-access": { label: "No access", tone: "text-[#dc2626]", icon: "x" },
  };
  const item = config[value];
  return (
    <div className={cn("inline-flex items-center gap-2 text-[14px] font-medium", item.tone)}>
      {item.icon === "check" ? <Check className="h-4 w-4" strokeWidth={2.2} /> : null}
      {item.icon === "eye" ? <Eye className="h-4 w-4" strokeWidth={2.1} /> : null}
      {item.icon === "x" ? <X className="h-4 w-4" strokeWidth={2.2} /> : null}
      <span>{item.label}</span>
    </div>
  );
}

export function TeamManagementSettings() {
  const [settingsSection, setSettingsSection] = useState<SettingsSection>("team-management");
  const [activeTab, setActiveTab] = useState<TeamTab>("users");
  const [teams3Tab, setTeams3Tab] = useState<Team3Tab>("overview");
  const [activeSheet, setActiveSheet] = useState<TeamSheet>(null);
  const [teams3RoleName, setTeams3RoleName] = useState("");
  const [teams3RolePermissionDraft, setTeams3RolePermissionDraft] = useState<Record<string, Teams3AccessValue>>(
    () => getDefaultTeams3RolePermissionDraft(),
  );
  const [createRolePermissionLevel, setCreateRolePermissionLevel] = useState<
    "view" | "edit" | "audit" | "manage" | "owner"
  >("edit");
  const [createRoleGlobalScope, setCreateRoleGlobalScope] = useState<
    "all-sites" | "site-groups" | "sites"
  >("site-groups");
  const [createRoleScopeOpen, setCreateRoleScopeOpen] = useState(false);
  const [targetsScopeMode, setTargetsScopeMode] = useState<"inherit" | "custom">(
    "inherit",
  );
  const [inviteSiteAccessMode, setInviteSiteAccessMode] = useState<
    "all-sites" | "site-groups" | "sites"
  >("all-sites");
  const [selectedSiteGroups, setSelectedSiteGroups] = useState<string[]>([
    "Argentina country group",
  ]);
  const [selectedSites, setSelectedSites] = useState<string[]>(["Porto Alegre"]);
  const [roleSelectedSiteGroups, setRoleSelectedSiteGroups] = useState<string[]>([
    "Argentina country group",
  ]);
  const [roleSelectedSites, setRoleSelectedSites] = useState<string[]>(["Porto Alegre"]);
  const [roleModules, setRoleModules] = useState({
    overview: true,
    measure: true,
    respond: true,
    report: false,
    energyTargets: true,
    implementingPartners: true,
    projects: true,
    targetTracking: true,
    waterStewardship: true,
    waterTargets: true,
  });

  const usersHeaders = useMemo(
    () => ["", "User", "Role assigned", "Assigned sites / groups", "TT visibility", "TT edit scope"],
    [],
  );
  const rolesHeaders = useMemo(
    () => ["", "Role", "Permission level", "TT visibility", "TT edit scope", "Financial data"],
    [],
  );
  const showTargetsPermissions =
    roleModules.respond && (roleModules.energyTargets || roleModules.waterTargets);
  const canRoleEditTargets =
    createRolePermissionLevel === "edit" ||
    createRolePermissionLevel === "manage" ||
    createRolePermissionLevel === "owner";
  const teams3RoleSummary = useMemo(() => {
    const roleLabel = teams3RoleName.trim() || "This role";
    const manageUsers = teams3RolePermissionDraft["Platform::Manage roles and user assignments"];
    const manageRules = teams3RolePermissionDraft["Platform::Configure company-wide access rules"];
    const viewTargets = teams3RolePermissionDraft["Respond::View Targets and scenarios"];
    const editTargets = teams3RolePermissionDraft["Respond::Edit Targets in assigned scope"];
    const financials = teams3RolePermissionDraft["Respond::View financial data"];
    const rollups = teams3RolePermissionDraft["Cross-site visibility::View company rollups beyond assigned scope"];
    const projects = teams3RolePermissionDraft["Cross-site visibility::Attach projects in assigned scope"];

    return `${roleLabel} ${describeTeams3Access(manageUsers, "manage")} for role assignments and ${describeTeams3Access(manageRules, "manage")} for company-wide access rules. In Targets, it ${describeTeams3Access(viewTargets, "view")}, ${describeTeams3Access(editTargets, "edit")}, and ${describeTeams3Access(financials, "financial")}. For cross-site workflows, it ${describeTeams3Access(rollups, "view")} when reviewing company rollups and ${describeTeams3Access(projects, "edit")} when attaching projects.`;
  }, [teams3RoleName, teams3RolePermissionDraft]);

  const openTeams3CreateRole = () => {
    setTeams3RoleName("");
    setTeams3RolePermissionDraft(getDefaultTeams3RolePermissionDraft());
    setActiveSheet("create-teams3-role");
  };

  const isSettingsItemActive = (label: string) => {
    if (label === "Team management") return settingsSection === "team-management";
    if (label === "Teams 2") return settingsSection === "teams-2";
    if (label === "Teams 3") return settingsSection === "teams-3";
    return false;
  };

  const toggleListValue = (
    value: string,
    current: string[],
    setter: (values: string[]) => void,
  ) => {
    setter(
      current.includes(value)
        ? current.filter((item) => item !== value)
        : [...current, value],
    );
  };

  return (
    <div className="min-h-full bg-white">
      <div className="grid min-h-full grid-cols-[200px_minmax(0,1fr)]">
        <aside className="border-r border-[#e8edf4] bg-white p-5">
          <div className="space-y-7">
            {settingsNav.map((group) => (
              <div key={group.title}>
                <div className="mb-3 text-[14px] font-medium text-[#9aa3b2]">{group.title}</div>
                <div className="space-y-1">
                  {group.items.map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => {
                        if (item.label === "Team management") setSettingsSection("team-management");
                        if (item.label === "Teams 2") setSettingsSection("teams-2");
                        if (item.label === "Teams 3") setSettingsSection("teams-3");
                      }}
                      className={cn(
                        "flex w-full items-center justify-between rounded-[12px] px-4 py-2.5 text-left text-[14px] font-semibold transition-colors",
                        isSettingsItemActive(item.label)
                          ? "bg-[#eff2f4] text-[#4b5563]"
                          : "text-[#555f6d] hover:bg-[#f7f9fb]",
                      )}
                    >
                      <span>{item.label}</span>
                      {item.trailingHelp ? <CircleHelp className="h-4 w-4 text-[#7c8796]" /> : null}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </aside>

        <section className="min-w-0 bg-white">
          <div className="overflow-hidden rounded-[18px] bg-white">
            {settingsSection === "teams-3" ? (
              <div className="p-0">
                <div className="border-b border-[#dfe6ef] px-14 pt-8">
                  <h2 className="text-[18px] font-semibold text-[#1f2937]">Roles</h2>
                  <p className="mt-2 max-w-[980px] text-[14px] leading-7 text-[#6b7280]">
                    Roles are bundles of permissions. They make it easier to compare access across the company because the role definitions stay centralized and user assignments stay separate.
                  </p>

                  <div className="mt-6 flex items-center gap-8 border-b border-[#dfe6ef]">
                    {[
                      { key: "overview", label: "Overview" },
                      { key: "permission-details", label: "Permission details" },
                      { key: "users-assigned", label: "Users assigned" },
                    ].map((tab) => (
                      <button
                        key={tab.key}
                        type="button"
                        onClick={() => setTeams3Tab(tab.key as Team3Tab)}
                        className={cn(
                          "border-b-2 px-0 pb-3 pt-0 text-[14px] font-semibold transition-colors",
                          teams3Tab === tab.key
                            ? "border-[#7c3aed] text-[#1f2937]"
                            : "border-transparent text-[#7b8390] hover:text-[#4b5563]",
                        )}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </div>

                {teams3Tab === "overview" ? (
                  <div className="px-14 py-8">
                    <div className="mb-5 flex items-center justify-end">
                      <Button
                        className="h-[40px] rounded-[12px] bg-[#3F6EE8] px-4 text-[14px] font-semibold text-white hover:bg-[#345FD4]"
                        onClick={openTeams3CreateRole}
                      >
                        <Plus className="mr-2 h-4 w-4" />
                        Create custom role
                      </Button>
                    </div>
                    <div className="mb-6 rounded-[14px] border border-[#e6ebf2] bg-[#fbfcfd] px-5 py-4 text-[14px] leading-6 text-[#374151]">
                      Start from roles, not users. Define the role once, compare permissions side by side, and then assign users to the right role and site scope.
                    </div>
                    <div className="overflow-hidden rounded-[14px] border border-[#edf1f7] bg-white">
                      <Table className="text-[14px]">
                        <TableHeader className="bg-[#f7f9fc]">
                          <TableRow className="border-[#edf1f7] hover:bg-transparent">
                            {["Role", "Description", "Default scope", "Assigned users"].map((header) => (
                              <TableHead key={header} className="h-[52px] px-6 text-[14px] font-semibold text-[#4b5563]">
                                {header}
                              </TableHead>
                            ))}
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {teams3RoleCards.map((row) => (
                            <TableRow key={row.role} className="border-[#edf1f7] hover:bg-transparent">
                              <TableCell className="px-6 py-5 text-[14px] font-semibold text-[#1f2937]">{row.role}</TableCell>
                              <TableCell className="px-6 py-5 text-[14px] leading-6 text-[#374151]">{row.description}</TableCell>
                              <TableCell className="px-6 py-5 text-[14px] text-[#374151]">{row.defaultScope}</TableCell>
                              <TableCell className="px-6 py-5 text-[14px] text-[#374151]">{row.assignedUsers}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </div>
                ) : null}

                {teams3Tab === "permission-details" ? (
                  <div className="px-14 py-8">
                    <div className="mb-6 rounded-[14px] border border-[#e6ebf2] bg-[#fbfcfd] px-5 py-4 text-[14px] leading-6 text-[#374151]">
                      This view is role-first: the columns are the roles, and the rows are the actions. It makes scope differences and edit rights much easier to compare without jumping user by user.
                    </div>
                    <div className="overflow-hidden rounded-[14px] border border-[#edf1f7] bg-white">
                      <Table className="text-[14px]">
                        <TableHeader className="bg-[#f7f9fc]">
                          <TableRow className="border-[#edf1f7] hover:bg-transparent">
                            <TableHead className="h-[52px] w-[28%] px-6 text-[14px] font-semibold text-[#4b5563]">Actions</TableHead>
                            <TableHead className="h-[52px] px-5 text-[14px] font-semibold text-[#4b5563]">Company owner</TableHead>
                            <TableHead className="h-[52px] px-5 text-[14px] font-semibold text-[#4b5563]">Can manage</TableHead>
                            <TableHead className="h-[52px] px-5 text-[14px] font-semibold text-[#4b5563]">Can edit</TableHead>
                            <TableHead className="h-[52px] px-5 text-[14px] font-semibold text-[#4b5563]">Can audit</TableHead>
                            <TableHead className="h-[52px] px-5 text-[14px] font-semibold text-[#4b5563]">Can view</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {teams3PermissionMatrix.map((section) => (
                            <Fragment key={section.section}>
                              <TableRow className="border-[#edf1f7] bg-[#fafbfc] hover:bg-[#fafbfc]">
                                <TableCell colSpan={6} className="px-6 py-4 text-[14px] font-semibold text-[#1f2937]">
                                  {section.section}
                                </TableCell>
                              </TableRow>
                              {section.rows.map((row) => (
                                <TableRow key={`${section.section}-${row.action}`} className="border-[#edf1f7] hover:bg-transparent">
                                  <TableCell className="px-6 py-5 text-[14px] text-[#1f2937]">{row.action}</TableCell>
                                  <TableCell className="px-5 py-5"><Teams3AccessLabel value={row.owner as Teams3AccessValue} /></TableCell>
                                  <TableCell className="px-5 py-5"><Teams3AccessLabel value={row.manage as Teams3AccessValue} /></TableCell>
                                  <TableCell className="px-5 py-5"><Teams3AccessLabel value={row.edit as Teams3AccessValue} /></TableCell>
                                  <TableCell className="px-5 py-5"><Teams3AccessLabel value={row.audit as Teams3AccessValue} /></TableCell>
                                  <TableCell className="px-5 py-5"><Teams3AccessLabel value={row.view as Teams3AccessValue} /></TableCell>
                                </TableRow>
                              ))}
                            </Fragment>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </div>
                ) : null}

                {teams3Tab === "users-assigned" ? (
                  <div className="px-14 py-8">
                    <div className="mb-6 rounded-[14px] border border-[#e6ebf2] bg-[#fbfcfd] px-5 py-4 text-[14px] leading-6 text-[#374151]">
                      Users only need two assignments here: a role and a site scope. The role carries the permission logic, and the user assignment provides the concrete sites or site groups.
                    </div>
                    <div className="mb-5 flex items-center gap-4">
                      <div className="flex h-[44px] w-[420px] overflow-hidden rounded-[13px] border border-[#bcc7d6] bg-white">
                        <Input
                          placeholder="Search users"
                          className="h-full border-0 text-[14px] shadow-none focus-visible:ring-0"
                        />
                        <div className="flex w-[56px] items-center justify-center border-l border-[#bcc7d6] text-[#4b5563]">
                          <Search className="h-5 w-5" />
                        </div>
                      </div>
                      <Select defaultValue="all-roles">
                        <SelectTrigger className="h-[40px] w-[220px] rounded-full border-[#cdd5df] text-[14px] text-[#525b67]">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all-roles">All roles</SelectItem>
                          <SelectItem value="owner">Company owner</SelectItem>
                          <SelectItem value="manage">Can manage</SelectItem>
                          <SelectItem value="edit">Can edit</SelectItem>
                          <SelectItem value="audit">Can audit</SelectItem>
                          <SelectItem value="view">Can view</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="overflow-hidden rounded-[14px] border border-[#edf1f7] bg-white">
                      <Table className="text-[14px]">
                        <TableHeader className="bg-[#f7f9fc]">
                          <TableRow className="border-[#edf1f7] hover:bg-transparent">
                            {["Name", "Email", "Role", "Assigned scope"].map((header) => (
                              <TableHead key={header} className="h-[52px] px-6 text-[14px] font-semibold text-[#4b5563]">
                                {header}
                              </TableHead>
                            ))}
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {teams3UsersAssigned.map((row) => (
                            <TableRow key={row.email} className="border-[#edf1f7] hover:bg-transparent">
                              <TableCell className="px-6 py-5 text-[14px] font-semibold text-[#1f2937]">{row.name}</TableCell>
                              <TableCell className="px-6 py-5 text-[14px] text-[#374151]">{row.email}</TableCell>
                              <TableCell className="px-6 py-5 text-[14px] text-[#374151]">{row.role}</TableCell>
                              <TableCell className="px-6 py-5 text-[14px] text-[#374151]">{row.scope}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </div>
                ) : null}
              </div>
            ) : (
              <>
                <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as TeamTab)}>
                  <TabsList className="inline-flex h-auto w-full justify-start gap-8 rounded-none border-b border-[#dfe6ef] bg-transparent p-0 shadow-none">
                    <TabsTrigger
                      value="users"
                      className="rounded-none border-b-2 border-transparent px-0 pb-3 pt-4 text-[14px] font-semibold text-[#8b93a2] transition-colors hover:text-[#667085] data-[state=active]:border-[#1d6b85] data-[state=active]:bg-transparent data-[state=active]:text-[#225f78] data-[state=active]:shadow-none"
                    >
                      Users
                    </TabsTrigger>
                    <TabsTrigger
                      value="roles"
                      className="rounded-none border-b-2 border-transparent px-0 pb-3 pt-4 text-[14px] font-semibold text-[#8b93a2] transition-colors hover:text-[#667085] data-[state=active]:border-[#1d6b85] data-[state=active]:bg-transparent data-[state=active]:text-[#225f78] data-[state=active]:shadow-none"
                    >
                      Roles
                    </TabsTrigger>
                    <TabsTrigger
                      value="permissions"
                      className="rounded-none border-b-2 border-transparent px-0 pb-3 pt-4 text-[14px] font-semibold text-[#8b93a2] transition-colors hover:text-[#667085] data-[state=active]:border-[#1d6b85] data-[state=active]:bg-transparent data-[state=active]:text-[#225f78] data-[state=active]:shadow-none"
                    >
                      Permissions
                    </TabsTrigger>
                  </TabsList>
                </Tabs>

                {settingsSection === "teams-2" ? (
              <div className="p-0">
                {activeTab === "users" ? (
                  <div className="px-0 py-0">
                    <div className="flex items-start justify-between gap-6 px-14 pt-8">
                      <div>
                        <h2 className="text-[16px] font-semibold text-[#3d4148]">Teams 2: users</h2>
                        <p className="mt-2 max-w-[960px] text-[14px] leading-7 text-[#6b7280]">
                          This version separates access into three clear layers: the role defines what someone can do, the assigned sites or site groups define their default scope, and feature access profiles handle the cases where a specific feature needs different behavior than the rest of the platform.
                        </p>
                      </div>
                    </div>

                    <div className="mt-6 grid gap-4 px-14 lg:grid-cols-3">
                      {[
                        {
                          step: "1",
                          title: "Choose a role",
                          text: "Start with the maximum capability: Company owner, Can manage, Can edit, Can audit, or Can view.",
                        },
                        {
                          step: "2",
                          title: "Assign sites or groups",
                          text: "Give the user all sites, selected site groups, or selected sites once. That becomes the default scope for every feature.",
                        },
                        {
                          step: "3",
                          title: "Apply feature access profiles only when needed",
                          text: "If one feature needs different behavior, the role can carry a reusable profile such as “view all, edit assigned” without changing the rest of the platform.",
                        },
                      ].map((card) => (
                        <div key={card.step} className="rounded-[14px] border border-[#e5edf5] bg-[#fbfdff] p-5">
                          <div className="mb-3 flex h-7 w-7 items-center justify-center rounded-full bg-[#e9f4fb] text-[14px] font-semibold text-[#1d6b85]">
                            {card.step}
                          </div>
                          <div className="text-[14px] font-semibold text-[#1f2937]">{card.title}</div>
                          <p className="mt-2 text-[14px] leading-6 text-[#6b7280]">{card.text}</p>
                        </div>
                      ))}
                    </div>

                    <div className="mt-8 px-14 pb-10">
                      <div className="overflow-hidden rounded-[14px] border border-[#edf1f7] bg-white">
                        <Table className="text-[14px]">
                          <TableHeader className="bg-[#f7f9fc]">
                            <TableRow className="border-[#edf1f7] hover:bg-transparent">
                              {["User", "Role", "Assigned scope", "Feature access profile", "Financial data"].map((header) => (
                                <TableHead key={header} className="h-[52px] px-6 text-[14px] font-semibold text-[#4b5563]">
                                  {header}
                                </TableHead>
                              ))}
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {teams2UserRows.map((row) => (
                              <TableRow key={row.user} className="border-[#edf1f7] hover:bg-transparent">
                                <TableCell className="px-6 py-5 text-[14px] font-semibold text-[#1f2937]">{row.user}</TableCell>
                                <TableCell className="px-6 py-5 text-[14px] text-[#374151]">{row.role}</TableCell>
                                <TableCell className="px-6 py-5 text-[14px] text-[#374151]">{row.assignedScope}</TableCell>
                                <TableCell className="px-6 py-5 text-[14px] text-[#374151]">{row.featureProfile}</TableCell>
                                <TableCell className="px-6 py-5 text-[14px] text-[#374151]">{row.financials}</TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>
                    </div>
                  </div>
                ) : null}

                {activeTab === "roles" ? (
                  <div className="px-0 py-0">
                    <div className="flex items-start justify-between gap-6 px-14 pt-8">
                      <div>
                        <h2 className="text-[16px] font-semibold text-[#3d4148]">Teams 2: roles</h2>
                        <p className="mt-2 max-w-[980px] text-[14px] leading-7 text-[#6b7280]">
                          Roles stay stable and scalable in this model. A role defines the capability ceiling, the platform scope stays global to the role, and reusable feature access profiles let any feature opt into a different scope behavior when needed.
                        </p>
                      </div>
                    </div>

                    <div className="mt-6 grid gap-4 px-14 lg:grid-cols-3">
                      <InfoPanel
                        title="Base role capability"
                        description="The role answers only one core question first: is this user a viewer, auditor, editor, manager, or owner?"
                      />
                      <InfoPanel
                        title="Default scope for all features"
                        description="The role then defines whether users work across all sites, selected site groups, or selected sites by default."
                      />
                      <InfoPanel
                        title="Feature access profiles on the role"
                        description="If a specific feature needs different visibility or edit behavior, attach a reusable profile to the role once and reuse it everywhere that role is assigned."
                      />
                    </div>

                    <div className="mt-8 px-14 pb-10">
                      <div className="overflow-hidden rounded-[14px] border border-[#edf1f7] bg-white">
                        <Table className="text-[14px]">
                          <TableHeader className="bg-[#f7f9fc]">
                            <TableRow className="border-[#edf1f7] hover:bg-transparent">
                              {["Role", "Base permission", "Default scope", "Feature access profile", "Typical use"].map((header) => (
                                <TableHead key={header} className="h-[52px] px-6 text-[14px] font-semibold text-[#4b5563]">
                                  {header}
                                </TableHead>
                              ))}
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {teams2RoleRows.map((row) => (
                              <TableRow key={row.role} className="border-[#edf1f7] hover:bg-transparent">
                                <TableCell className="px-6 py-5 text-[14px] font-semibold text-[#1f2937]">{row.role}</TableCell>
                                <TableCell className="px-6 py-5 text-[14px] text-[#374151]">{row.permission}</TableCell>
                                <TableCell className="px-6 py-5 text-[14px] text-[#374151]">{row.defaultScope}</TableCell>
                                <TableCell className="px-6 py-5 text-[14px] text-[#374151]">{row.accessProfile}</TableCell>
                                <TableCell className="px-6 py-5 text-[14px] text-[#374151]">{row.useCase}</TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>
                    </div>
                  </div>
                ) : null}

                {activeTab === "permissions" ? (
                  <div className="px-0 py-0">
                    <div className="px-14 pt-8">
                      <h2 className="text-[16px] font-semibold text-[#3d4148]">Teams 2: permissions</h2>
                      <p className="mt-2 max-w-[980px] text-[14px] leading-7 text-[#6b7280]">
                        This proposal treats Teams as a company-wide permissions system first. Any feature may use a feature access profile when it needs behavior that differs from the role default. That keeps the model scalable without pushing exceptions down to individual users.
                      </p>
                    </div>

                    <div className="mt-6 grid gap-6 px-14 pb-10 lg:grid-cols-[0.95fr_1.05fr]">
                      <div className="rounded-[14px] border border-[#edf1f7] bg-white">
                        <div className="border-b border-[#edf1f7] px-6 py-4 text-[14px] font-semibold text-[#1f2937]">
                          Company access model
                        </div>
                        <Table className="text-[14px]">
                          <TableHeader className="bg-[#f7f9fc]">
                            <TableRow className="border-[#edf1f7] hover:bg-transparent">
                              <TableHead className="h-[52px] px-6 text-[14px] font-semibold text-[#4b5563]">Rule</TableHead>
                              <TableHead className="h-[52px] px-6 text-[14px] font-semibold text-[#4b5563]">How it works</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {teams2Rules.map((row) => (
                              <TableRow key={row.rule} className="border-[#edf1f7] hover:bg-transparent">
                                <TableCell className="px-6 py-5 text-[14px] font-semibold text-[#1f2937]">{row.rule}</TableCell>
                                <TableCell className="px-6 py-5 text-[14px] leading-6 text-[#374151]">{row.meaning}</TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>

                      <div className="rounded-[14px] border border-[#edf1f7] bg-white">
                        <div className="border-b border-[#edf1f7] px-6 py-4 text-[14px] font-semibold text-[#1f2937]">
                          Feature access profile library
                        </div>
                        <Table className="text-[14px]">
                          <TableHeader className="bg-[#f7f9fc]">
                            <TableRow className="border-[#edf1f7] hover:bg-transparent">
                              {["Profile", "Applies to", "Visibility", "Editing", "Financial data"].map((header) => (
                                <TableHead key={header} className="h-[52px] px-6 text-[14px] font-semibold text-[#4b5563]">
                                  {header}
                                </TableHead>
                              ))}
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {teams2ProfileRows.map((row) => (
                              <TableRow key={row.profile} className="border-[#edf1f7] hover:bg-transparent">
                                <TableCell className="px-6 py-5 text-[14px] font-semibold text-[#1f2937]">{row.profile}</TableCell>
                                <TableCell className="px-6 py-5 text-[14px] leading-6 text-[#374151]">{row.appliesTo}</TableCell>
                                <TableCell className="px-6 py-5 text-[14px] leading-6 text-[#374151]">{row.visibility}</TableCell>
                                <TableCell className="px-6 py-5 text-[14px] leading-6 text-[#374151]">{row.editing}</TableCell>
                                <TableCell className="px-6 py-5 text-[14px] leading-6 text-[#374151]">{row.financials}</TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>
                    </div>
                  </div>
                ) : null}
              </div>
            ) : (
            <div className="p-0">
              {activeTab === "users" ? (
                <div className="px-0 py-0">
                  <div className="flex items-start justify-between gap-6 px-14 pt-8">
                    <div>
                      <h2 className="text-[16px] font-semibold text-[#3d4148]">Company users</h2>
                      <p className="mt-2 text-[14px] leading-7 text-[#6b7280]">
                        Assign each user a role, a view scope, and an edit scope. Use individual overrides only when one person needs access outside the standard model.
                      </p>
                    </div>
                    <button className="mt-1 inline-flex items-center gap-2 text-[14px] font-semibold text-[#24698a]">
                      <Play className="h-4 w-4" />
                      Learn about this feature
                    </button>
                  </div>

                  <div className="mt-6 grid gap-4 px-14 lg:grid-cols-2">
                    <InfoPanel
                      title="Standard access model"
                      description="Each user should be configured with three things: a role, a view scope, and an edit scope. This is the default way to support users who can view all sites but edit only their assigned sites."
                    />
                    <InfoPanel
                      title="Scalable setup"
                      description="If 200 users need the same Target Tracking behavior, define it once in the role and assign that role broadly. Users should only differ by their assigned sites or site groups."
                    />
                  </div>

                  <div className="mt-8 flex items-center gap-4 px-14">
                    <div className="flex h-[44px] w-[486px] overflow-hidden rounded-[13px] border border-[#bcc7d6] bg-white">
                      <Input
                        placeholder="Search users by name or email..."
                        className="h-full border-0 text-[14px] shadow-none focus-visible:ring-0"
                      />
                      <div className="flex w-[56px] items-center justify-center border-l border-[#bcc7d6] text-[#4b5563]">
                        <Search className="h-5 w-5" />
                      </div>
                    </div>
                    <div className="ml-auto flex items-center gap-3">
                      <Button variant="outline" className="h-[44px] rounded-[13px] border-[#bcc7d6] px-5 text-[14px] font-semibold text-[#4b5563]">
                        <Download className="mr-2 h-4 w-4" />
                        Export
                      </Button>
                      <Button
                        className="h-[44px] rounded-[13px] bg-[#3F6EE8] px-5 text-[14px] font-semibold text-white hover:bg-[#345FD4]"
                        onClick={() => setActiveSheet("invite-user")}
                      >
                        <BriefcaseBusiness className="mr-2 h-4 w-4" />
                        Invite users
                      </Button>
                      <Button className="h-[44px] rounded-[13px] bg-[#3F6EE8] px-5 text-[14px] font-semibold text-white hover:bg-[#345FD4]">
                        <Upload className="mr-2 h-4 w-4" />
                        Bulk upload users
                      </Button>
                    </div>
                  </div>

                  <div className="mt-8 flex items-center gap-4 px-14">
                    <Select defaultValue="all">
                      <SelectTrigger className="h-[40px] w-[306px] rounded-full border-[#cdd5df] text-[14px] text-[#525b67]">
                        <SelectValue placeholder="Role assigned: All options" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Role assigned: All options</SelectItem>
                      </SelectContent>
                    </Select>
                    <Select defaultValue="permissions-all">
                      <SelectTrigger className="h-[40px] w-[280px] rounded-full border-[#cdd5df] text-[14px] text-[#525b67]">
                        <SelectValue placeholder="View scope: All options" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="permissions-all">View scope: All options</SelectItem>
                      </SelectContent>
                    </Select>
                    <Select defaultValue="roles-all">
                      <SelectTrigger className="h-[40px] w-[290px] rounded-full border-[#cdd5df] text-[14px] text-[#525b67]">
                        <SelectValue placeholder="Assigned sites / groups: All options" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="roles-all">Assigned sites / groups: All options</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="mt-6 px-14 pb-10">
                    <EmptyTable
                      headers={usersHeaders}
                      title="No user assignments to display yet"
                      description="This table will show one row per user with their assigned role and site scope. Target Tracking visibility and edit behavior come from the selected role."
                    />
                  </div>
                </div>
              ) : null}

              {activeTab === "roles" ? (
                <div className="px-0 py-0">
                  <div className="flex items-start justify-between gap-6 px-14 pt-8">
                    <div>
                      <h2 className="text-[16px] font-semibold text-[#3d4148]">Company roles</h2>
                      <p className="mt-2 text-[14px] leading-7 text-[#6b7280]">
                        Roles define what a user can do. View scope and edit scope are assigned per user in the Users tab and should not be built into the role itself.
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 px-14">
                    <InfoPanel
                      title="How roles work"
                      description="Think of roles as the maximum allowed capability. Targets permissions can narrow or scope that capability for the Targets feature, but they must never elevate someone beyond the base role."
                    />
                  </div>

                  <div className="mt-8 flex items-center gap-4 px-14">
                    <div className="flex h-[44px] w-[486px] overflow-hidden rounded-[13px] border border-[#bcc7d6] bg-white">
                      <Input
                        placeholder="Search roles by name..."
                        className="h-full border-0 text-[14px] shadow-none focus-visible:ring-0"
                      />
                      <div className="flex w-[56px] items-center justify-center border-l border-[#bcc7d6] text-[#4b5563]">
                        <Search className="h-5 w-5" />
                      </div>
                    </div>
                    <div className="ml-auto flex items-center gap-3">
                      <Button variant="outline" className="h-[44px] rounded-[13px] border-[#bcc7d6] px-5 text-[14px] font-semibold text-[#4b5563]">
                        <Download className="mr-2 h-4 w-4" />
                        Export
                      </Button>
                      <Button
                        className="h-[44px] rounded-[13px] bg-[#3F6EE8] px-5 text-[14px] font-semibold text-white hover:bg-[#345FD4]"
                        onClick={() => setActiveSheet("create-role")}
                      >
                        <Plus className="mr-2 h-4 w-4" />
                        New role
                      </Button>
                      <Button className="h-[44px] rounded-[13px] bg-[#3F6EE8] px-5 text-[14px] font-semibold text-white hover:bg-[#345FD4]">
                        Create default TT roles
                      </Button>
                    </div>
                  </div>

                  <div className="mt-8 flex items-center gap-4 px-14">
                    <Select defaultValue="permissions-all">
                      <SelectTrigger className="h-[40px] w-[280px] rounded-full border-[#cdd5df] text-[14px] text-[#525b67]">
                        <SelectValue placeholder="Role capability: All options" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="permissions-all">Role capability: All options</SelectItem>
                      </SelectContent>
                    </Select>
                    <Select defaultValue="roles-all">
                      <SelectTrigger className="h-[40px] w-[290px] rounded-full border-[#cdd5df] text-[14px] text-[#525b67]">
                        <SelectValue placeholder="Financial data: All options" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="roles-all">Financial data: All options</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="mt-6 px-14 pb-10">
                    <EmptyTable
                      headers={rolesHeaders}
                      title="No Target Tracking roles to display yet"
                      description="The role table is ready for capability bundles such as Viewer, Editor, Auditor, Manager, and Company Owner, each with its own TT visibility, TT edit scope, and financial data rules."
                    />
                  </div>
                </div>
              ) : null}

              {activeTab === "permissions" ? (
                <div className="px-0 py-0">
                  <div className="px-14 pt-8">
                    <h2 className="text-[16px] font-semibold text-[#3d4148]">Permissions</h2>
                    <p className="mt-2 max-w-[1180px] text-[14px] leading-7 text-[#6b7280]">
                      Configure company-wide access rules here. The first section defines the standard access model for all users. The sections below define what each role can do across features, including Target Tracking. Feature rules can scope a role down, but they should not upgrade a role beyond its base permission level.
                    </p>
                  </div>

                  <div className="mt-6 border-t border-dashed border-[#d5dde8] px-14 pb-10 pt-7">
                    <Table className="w-full text-[14px]">
                      <TableHeader>
                        <TableRow className="border-[#dfe5ec] hover:bg-transparent">
                          <TableHead className="h-[52px] w-[46%] px-6 text-[14px] font-medium text-[#111827]">Actions</TableHead>
                          <TableHead className="h-[58px] px-4 text-center"><InfoHeader label="Owner" /></TableHead>
                          <TableHead className="h-[58px] px-4 text-center"><InfoHeader label="Can manage" /></TableHead>
                          <TableHead className="h-[58px] px-4 text-center"><InfoHeader label="Can edit" /></TableHead>
                          <TableHead className="h-[58px] px-4 text-center"><InfoHeader label="Can audit" /></TableHead>
                          <TableHead className="h-[58px] px-4 text-center"><InfoHeader label="Can view" /></TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {mergedPermissionSections.map((section) => {
                          const SectionIcon = section.icon;
                          return (
                            <Fragment key={section.title}>
                              <TableRow key={`${section.title}-section`} className="border-[#dfe5ec] bg-[#f5f7fa] hover:bg-[#f5f7fa]">
                                <TableCell colSpan={6} className="px-8 py-5">
                                  <div className="flex items-center gap-3 text-[14px] font-semibold text-[#111827]">
                                    <SectionIcon className="h-5 w-5 text-[#111827]" />
                                    {section.title}
                                  </div>
                                </TableCell>
                              </TableRow>
                              {section.rows.map((row, index) => (
                                <TableRow key={`${section.title}-${index}`} className="border-[#dfe5ec] hover:bg-transparent">
                                  <TableCell className="px-8 py-6 text-[14px] leading-7 text-[#111827]">
                                    {row.action}
                                  </TableCell>
                                  <TableCell className="px-4 py-4 text-center">
                                    {section.variant === "rules" ? <PolicyChip label={row.companyOwnerLabel ?? ""} /> : <PermissionDot allowed={row.owner} />}
                                  </TableCell>
                                  <TableCell className="px-4 py-4 text-center">
                                    {section.variant === "rules" ? <PolicyChip label={row.canManageLabel ?? ""} /> : <PermissionDot allowed={row.manage} />}
                                  </TableCell>
                                  <TableCell className="px-4 py-4 text-center">
                                    {section.variant === "rules" ? <PolicyChip label={row.canEditLabel ?? ""} /> : <PermissionDot allowed={row.edit} />}
                                  </TableCell>
                                  <TableCell className="px-4 py-4 text-center">
                                    {section.variant === "rules" ? <PolicyChip label={row.canAuditLabel ?? ""} /> : <PermissionDot allowed={row.audit} />}
                                  </TableCell>
                                  <TableCell className="px-4 py-4 text-center">
                                    {section.variant === "rules" ? <PolicyChip label={row.canViewLabel ?? ""} /> : <PermissionDot allowed={row.view} />}
                                  </TableCell>
                                </TableRow>
                              ))}
                            </Fragment>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </div>
                </div>
              ) : null}
            </div>
                )}
              </>
            )}
          </div>
        </section>
      </div>

      <Sheet open={activeSheet === "create-teams3-role"} onOpenChange={(open) => !open && setActiveSheet(null)}>
        <SheetContent side="right" className="w-[48vw] max-w-none border-l border-[#dfe6ef] bg-white p-0 sm:max-w-none">
          <div className="flex h-full flex-col">
            <SheetHeader className="border-b border-[#dfe6ef] px-8 py-6 text-left">
              <SheetTitle className="text-[16px] font-semibold text-[#1f2937]">Create custom role</SheetTitle>
              <SheetDescription className="text-[14px] text-[#6b7280]">
                Create a role from scratch and define exactly what it can do. This flow is role-first: permissions are assigned here once, and users inherit them when they are assigned to the role.
              </SheetDescription>
            </SheetHeader>

            <div className="flex-1 space-y-6 overflow-y-auto px-8 py-6">
              <div className="space-y-2">
                <label className="text-[14px] font-medium text-[#374151]">Role name</label>
                <Input
                  className="h-[44px] text-[14px]"
                  placeholder="Enter role name"
                  value={teams3RoleName}
                  onChange={(event) => setTeams3RoleName(event.target.value)}
                />
              </div>

              <div className="rounded-[14px] border border-[#e6ebf2] bg-[#fbfcfd] px-5 py-4 text-[14px] leading-6 text-[#374151]">
                Choose the permission for each action. This is the role definition itself, so users assigned to this role will inherit these rules.
              </div>

              <div className="overflow-hidden rounded-[14px] border border-[#edf1f7] bg-white">
                <Table className="text-[14px]">
                  <TableHeader className="bg-[#f7f9fc]">
                    <TableRow className="border-[#edf1f7] hover:bg-transparent">
                      <TableHead className="h-[52px] w-[42%] px-6 text-[14px] font-semibold text-[#4b5563]">
                        Actions
                      </TableHead>
                      <TableHead className="h-[52px] px-6 text-[14px] font-semibold text-[#4b5563]">
                        Custom role permission
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {teams3PermissionMatrix.map((section) => (
                      <Fragment key={`teams3-create-${section.section}`}>
                        <TableRow className="border-[#edf1f7] bg-[#fafbfc] hover:bg-[#fafbfc]">
                          <TableCell colSpan={2} className="px-6 py-4 text-[14px] font-semibold text-[#1f2937]">
                            {section.section}
                          </TableCell>
                        </TableRow>
                        {section.rows.map((row) => {
                          const rowKey = `${section.section}::${row.action}`;
                          return (
                            <TableRow key={rowKey} className="border-[#edf1f7] hover:bg-transparent">
                              <TableCell className="px-6 py-5 text-[14px] text-[#1f2937]">
                                {row.action}
                              </TableCell>
                              <TableCell className="px-6 py-5">
                                <Select
                                  value={teams3RolePermissionDraft[rowKey]}
                                  onValueChange={(value) =>
                                    setTeams3RolePermissionDraft((prev) => ({
                                      ...prev,
                                      [rowKey]: value as Teams3AccessValue,
                                    }))
                                  }
                                >
                                  <SelectTrigger className="h-[40px] w-[220px] rounded-[12px] border-[#d5dde8] text-[14px]">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {getTeams3PermissionOptions(row.action).map((option) => (
                                      <SelectItem key={option} value={option}>
                                        {teams3AccessOptionLabels[option]}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </Fragment>
                    ))}
                  </TableBody>
                </Table>
              </div>

              <div className="rounded-[14px] border border-[#d9e5f1] bg-[#f7fbfe] px-5 py-4">
                <div className="text-[14px] font-semibold text-[#1f2937]">AI-suggested role summary</div>
                <p className="mt-2 text-[14px] leading-7 text-[#4b5563]">{teams3RoleSummary}</p>
              </div>
            </div>

            <SheetFooter className="border-t border-[#dfe6ef] px-8 py-5">
              <Button variant="outline" className="h-[44px] text-[14px]" onClick={() => setActiveSheet(null)}>
                Cancel
              </Button>
              <Button className="h-[44px] bg-[#3F6EE8] text-[14px] text-white hover:bg-[#345FD4]">
                Save role
              </Button>
            </SheetFooter>
          </div>
        </SheetContent>
      </Sheet>

      <Sheet open={activeSheet === "create-role"} onOpenChange={(open) => !open && setActiveSheet(null)}>
        <SheetContent side="right" className="w-[48vw] max-w-none border-l border-[#dfe6ef] bg-white p-0 sm:max-w-none">
          <div className="flex h-full flex-col">
            <SheetHeader className="border-b border-[#dfe6ef] px-8 py-6 text-left">
              <SheetTitle className="text-[16px] font-semibold text-[#1f2937]">Create new role</SheetTitle>
              <SheetDescription className="text-[14px] text-[#6b7280]">
                Build the role once here, then assign it to as many users as needed. Target Tracking behavior should live on the role, not on each user.
              </SheetDescription>
            </SheetHeader>
            <div className="flex-1 space-y-6 overflow-y-auto px-8 py-6">
              <div className="space-y-2">
                <label className="text-[14px] font-medium text-[#374151]">Role name</label>
                <Input className="h-[44px] text-[14px]" placeholder="Complete your role name..." />
              </div>
              <div className="space-y-2">
                <label className="text-[14px] font-medium text-[#374151]">Role description</label>
                <Textarea className="min-h-[96px] text-[14px]" placeholder="Complete your role description..." />
              </div>
              <div className="space-y-2">
                <label className="text-[14px] font-medium text-[#374151]">Permission level</label>
                <Select
                  value={createRolePermissionLevel}
                  onValueChange={(value) =>
                    setCreateRolePermissionLevel(
                      value as "view" | "edit" | "audit" | "manage" | "owner",
                    )
                  }
                >
                  <SelectTrigger className="h-[44px] text-[14px]">
                    <SelectValue placeholder="Select permission level" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="view">Can view</SelectItem>
                    <SelectItem value="edit">Can edit</SelectItem>
                    <SelectItem value="audit">Can audit</SelectItem>
                    <SelectItem value="manage">Can manage</SelectItem>
                    <SelectItem value="owner">Company owner</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-[14px] leading-6 text-[#6b7280]">
                  This is the base permission level for the role. Feature-specific settings can restrict this role, but they should not promote it beyond this level.
                </p>
              </div>
              <div className="space-y-2">
                <label className="text-[14px] font-medium text-[#374151]">Scope access for all features</label>
                <Popover open={createRoleScopeOpen} onOpenChange={setCreateRoleScopeOpen}>
                  <PopoverTrigger asChild>
                    <button
                      type="button"
                      className="flex h-[44px] w-full items-center justify-between rounded-[14px] border border-[#dfe6ef] bg-white px-5 text-left"
                    >
                      <span className="text-[14px] font-semibold text-[#1f2937]">
                        {createRoleGlobalScope === "all-sites"
                          ? "All sites"
                          : createRoleGlobalScope === "site-groups"
                            ? "Selected site groups"
                            : "Selected sites"}
                      </span>
                      <ChevronRight
                        className={cn(
                          "h-4 w-4 text-[#6b7280] transition-transform",
                          createRoleScopeOpen ? "rotate-90" : "rotate-0",
                        )}
                      />
                    </button>
                  </PopoverTrigger>
                  <PopoverContent
                    align="start"
                    className="z-[70] w-[420px] rounded-[14px] border border-[#dfe6ef] bg-white p-0 shadow-[0_12px_32px_rgba(15,23,42,0.12)]"
                  >
                    <div className="py-2">
                      {[
                        { key: "all-sites", label: "All sites" },
                        { key: "site-groups", label: "Site groups" },
                        { key: "sites", label: "Sites" },
                      ].map((option) => {
                        const isActive = createRoleGlobalScope === option.key;
                        return (
                          <button
                            key={option.key}
                            type="button"
                            className={cn(
                              "flex w-full items-center justify-between px-4 py-3 text-left text-[14px] font-medium",
                              isActive ? "bg-[#eef2f6] text-[#111827]" : "text-[#374151] hover:bg-[#f8fafc]",
                            )}
                            onClick={() => {
                              setCreateRoleGlobalScope(
                                option.key as "all-sites" | "site-groups" | "sites",
                              );
                              if (option.key === "all-sites") {
                                setCreateRoleScopeOpen(false);
                              }
                            }}
                          >
                            <span>{option.label}</span>
                            {isActive ? <Check className="h-4 w-4 text-[#111827]" /> : null}
                          </button>
                        );
                      })}
                    </div>

                    {createRoleGlobalScope !== "all-sites" ? (
                      <div className="border-t border-[#edf1f7] px-4 py-3">
                        <div className="mb-2 text-[14px] font-medium text-[#6b7280]">
                          {createRoleGlobalScope === "site-groups"
                            ? "Select site groups"
                            : "Select sites"}
                        </div>
                        <div className="max-h-[220px] overflow-y-auto rounded-[12px] border border-[#edf1f7]">
                          {(createRoleGlobalScope === "site-groups"
                            ? mockSiteGroups
                            : mockSites
                          ).map((item) => {
                            const checked =
                              createRoleGlobalScope === "site-groups"
                                ? roleSelectedSiteGroups.includes(item)
                                : roleSelectedSites.includes(item);
                            return (
                              <label
                                key={item}
                                className="flex items-center justify-between border-b border-[#edf1f7] px-4 py-3 last:border-b-0"
                              >
                                <span className="text-[14px] text-[#374151]">{item}</span>
                                <Checkbox
                                  checked={checked}
                                  onCheckedChange={() =>
                                    createRoleGlobalScope === "site-groups"
                                      ? toggleListValue(
                                          item,
                                          roleSelectedSiteGroups,
                                          setRoleSelectedSiteGroups,
                                        )
                                      : toggleListValue(
                                          item,
                                          roleSelectedSites,
                                          setRoleSelectedSites,
                                        )
                                  }
                                />
                              </label>
                            );
                          })}
                        </div>
                        <div className="mt-3 flex justify-end">
                          <Button
                            type="button"
                            className="h-[36px] rounded-[10px] bg-[#3F6EE8] px-4 text-[14px] text-white hover:bg-[#345FD4]"
                            onMouseDown={(event) => {
                              event.preventDefault();
                              event.stopPropagation();
                              setCreateRoleScopeOpen(false);
                            }}
                            onClick={() => setCreateRoleScopeOpen(false)}
                          >
                            Apply
                          </Button>
                        </div>
                      </div>
                    ) : null}
                  </PopoverContent>
                </Popover>
                <p className="text-[14px] leading-6 text-[#6b7280]">
                  This is the default scope that applies across the platform unless a feature defines its own scoped access behavior.
                </p>
              </div>

              <div className="rounded-[14px] border border-[#e5edf5] bg-white">
                <div className="border-b border-[#edf1f7] px-5 py-4">
                  <div className="text-[14px] font-semibold text-[#1f2937]">Role permissions</div>
                  <p className="mt-1 text-[14px] text-[#6b7280]">Use these toggles for cross-company feature access. Targets permissions will appear below only when Water Targets or Energy Targets are enabled under Responses.</p>
                </div>
                <div className="divide-y divide-[#edf1f7]">
                  <div className="flex items-center justify-between px-5 py-4">
                    <span className="text-[14px] font-medium text-[#374151]">Overview</span>
                    <Switch checked={roleModules.overview} onCheckedChange={(checked) => setRoleModules((prev) => ({ ...prev, overview: checked }))} />
                  </div>
                  <div className="flex items-center justify-between px-5 py-4">
                    <span className="text-[14px] font-medium text-[#374151]">Measure</span>
                    <Switch checked={roleModules.measure} onCheckedChange={(checked) => setRoleModules((prev) => ({ ...prev, measure: checked }))} />
                  </div>
                  <div className="px-5 py-4">
                    <div className="flex items-center justify-between">
                      <span className="text-[14px] font-medium text-[#374151]">Responses</span>
                      <Switch checked={roleModules.respond} onCheckedChange={(checked) => setRoleModules((prev) => ({ ...prev, respond: checked }))} />
                    </div>
                  </div>
                  {roleModules.respond ? (
                    <div className="divide-y divide-[#edf1f7] bg-[#fbfcfe]">
                      {[
                        { key: "energyTargets", label: "Energy Targets" },
                        { key: "implementingPartners", label: "Implementing Partners" },
                        { key: "projects", label: "Projects" },
                        { key: "targetTracking", label: "Target Tracking" },
                        { key: "waterStewardship", label: "Water Stewardship" },
                        { key: "waterTargets", label: "Water Targets" },
                      ].map((row) => (
                        <div key={row.key} className="flex items-center justify-between px-8 py-4">
                          <span className="text-[14px] text-[#4b5563]">{row.label}</span>
                          <Switch
                            checked={roleModules[row.key as keyof typeof roleModules]}
                            onCheckedChange={(checked) =>
                              setRoleModules((prev) => ({ ...prev, [row.key]: checked }))
                            }
                          />
                        </div>
                      ))}
                    </div>
                  ) : null}
                  <div className="flex items-center justify-between px-5 py-4">
                    <span className="text-[14px] font-medium text-[#374151]">Report</span>
                    <Switch checked={roleModules.report} onCheckedChange={(checked) => setRoleModules((prev) => ({ ...prev, report: checked }))} />
                  </div>
                </div>
              </div>

              {showTargetsPermissions ? (
                <div className="rounded-[14px] border border-[#e5edf5] bg-[#fbfdff] p-5">
                  <div className="text-[14px] font-semibold text-[#1f2937]">Targets permissions</div>
                  <p className="mt-1 text-[14px] leading-6 text-[#6b7280]">
                    Because this role can access Water Targets or Energy Targets, choose whether Targets should use the role’s default scope access or define a Targets-specific scope rule. These settings can narrow the role for Targets, but they cannot exceed the base permission level above.
                  </p>
                  <div className="mt-5 space-y-5">
                    <div className="space-y-2">
                      <label className="text-[14px] font-medium text-[#374151]">Scope access in Targets</label>
                      <Select
                        value={targetsScopeMode}
                        onValueChange={(value) =>
                          setTargetsScopeMode(value as "inherit" | "custom")
                        }
                      >
                        <SelectTrigger className="h-[44px] text-[14px]">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="inherit">Use the role scope access</SelectItem>
                          <SelectItem value="custom">Override scope access for Targets</SelectItem>
                        </SelectContent>
                      </Select>
                      <p className="text-[14px] leading-6 text-[#6b7280]">
                        {targetsScopeMode === "inherit"
                          ? `Targets will follow this role's default scope access: ${
                              createRoleGlobalScope === "all-sites"
                                ? "All sites"
                                : createRoleGlobalScope === "site-groups"
                                  ? "Selected site groups"
                                  : "Selected sites"
                            }.`
                          : "Targets will use their own scope rules without changing the role scope used by the rest of the platform."}
                      </p>
                    </div>
                    {targetsScopeMode === "custom" ? (
                      <>
                    <div className="space-y-2">
                      <label className="text-[14px] font-medium text-[#374151]">Which sites can this role view in Targets?</label>
                      <Select defaultValue="all-sites">
                        <SelectTrigger className="h-[44px] text-[14px]">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="assigned-sites">Only their assigned sites</SelectItem>
                          <SelectItem value="all-sites">All company sites</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[14px] font-medium text-[#374151]">Which sites can this role edit in Targets?</label>
                      <Select defaultValue={canRoleEditTargets ? "assigned-sites-edit" : "no-edit"}>
                        <SelectTrigger className="h-[44px] text-[14px]" disabled={!canRoleEditTargets}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="no-edit">No changes</SelectItem>
                          <SelectItem value="assigned-sites-edit">Only their assigned sites</SelectItem>
                          <SelectItem value="all-visible-edit">All visible sites</SelectItem>
                        </SelectContent>
                      </Select>
                      {!canRoleEditTargets ? (
                        <p className="text-[14px] leading-6 text-[#6b7280]">
                          This role is {createRolePermissionLevel === "audit" ? "audit-only" : "view-only"}, so editing in Targets is not available.
                        </p>
                      ) : null}
                    </div>
                    <div className="space-y-2">
                      <label className="text-[14px] font-medium text-[#374151]">Which financial data can this role view in Targets?</label>
                      <Select defaultValue="assigned-financials">
                        <SelectTrigger className="h-[44px] text-[14px]">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="hidden">Hidden</SelectItem>
                          <SelectItem value="assigned-financials">Only for their assigned sites</SelectItem>
                          <SelectItem value="all-financials">All visible sites</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                      </>
                    ) : null}
                  </div>
                </div>
              ) : null}
            </div>
            <SheetFooter className="border-t border-[#dfe6ef] px-8 py-5">
              <Button variant="outline" className="h-[44px] text-[14px]" onClick={() => setActiveSheet(null)}>Cancel</Button>
              <Button className="h-[44px] bg-[#3F6EE8] text-[14px] text-white hover:bg-[#345FD4]">Submit</Button>
            </SheetFooter>
          </div>
        </SheetContent>
      </Sheet>

      <Sheet open={activeSheet === "invite-user"} onOpenChange={(open) => !open && setActiveSheet(null)}>
        <SheetContent side="right" className="w-[48vw] max-w-none border-l border-[#dfe6ef] bg-white p-0 sm:max-w-none">
          <div className="flex h-full flex-col">
            <SheetHeader className="border-b border-[#dfe6ef] px-8 py-6 text-left">
              <SheetTitle className="text-[16px] font-semibold text-[#1f2937]">Invite user</SheetTitle>
              <SheetDescription className="text-[14px] text-[#6b7280]">
                Assign a role and the user’s sites or site groups. If the role includes a Targets-specific scope override, that override will apply automatically for Water Targets and Energy Targets.
              </SheetDescription>
            </SheetHeader>
            <div className="flex-1 space-y-6 overflow-y-auto px-8 py-6">
              <div className="space-y-2">
                <label className="text-[14px] font-medium text-[#374151]">User name</label>
                <Input className="h-[44px] text-[14px]" placeholder="Complete your user name..." />
              </div>
              <div className="space-y-2">
                <label className="text-[14px] font-medium text-[#374151]">Company email</label>
                <Input className="h-[44px] text-[14px]" placeholder="Complete your user email..." />
              </div>
              <div className="space-y-2">
                <label className="text-[14px] font-medium text-[#374151]">Confirm company email</label>
                <Input className="h-[44px] text-[14px]" placeholder="Confirm your user email..." />
              </div>
              <div className="space-y-2">
                <label className="text-[14px] font-medium text-[#374151]">User role</label>
                <Select defaultValue="e-lead">
                  <SelectTrigger className="h-[44px] text-[14px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="viewer">Cross-Func. Viewer</SelectItem>
                    <SelectItem value="e-lead">E-Lead</SelectItem>
                    <SelectItem value="env-manager">Env. Manager</SelectItem>
                    <SelectItem value="local-qesh">Local QESH</SelectItem>
                    <SelectItem value="central-qesh">Central QESH</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-[14px] font-medium text-[#374151]">Sites access</label>
                <div className="overflow-hidden rounded-[14px] border border-[#dfe6ef] bg-white">
                  <button
                    type="button"
                    className="flex w-full items-center justify-between px-5 py-4 text-left"
                    onClick={() => setInviteSiteAccessMode("all-sites")}
                  >
                    <div>
                      <div className="text-[14px] text-[#6b7280]">Access mode</div>
                      <div className="text-[14px] font-semibold text-[#1f2937]">
                        {inviteSiteAccessMode === "all-sites"
                          ? "All sites"
                          : inviteSiteAccessMode === "site-groups"
                            ? "Selected site groups"
                            : "Selected sites"}
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 rotate-90 text-[#6b7280]" />
                  </button>
                  <div className="border-t border-[#edf1f7]">
                    {[
                      { key: "all-sites", label: "All sites" },
                      { key: "site-groups", label: "Site groups" },
                      { key: "sites", label: "Sites" },
                    ].map((option) => (
                      <button
                        key={option.key}
                        type="button"
                        className={cn(
                          "flex w-full items-center justify-between border-b border-[#edf1f7] px-5 py-4 text-left last:border-b-0",
                          inviteSiteAccessMode === option.key
                            ? "bg-[#eef8fc]"
                            : "bg-white",
                        )}
                        onClick={() =>
                          setInviteSiteAccessMode(
                            option.key as "all-sites" | "site-groups" | "sites",
                          )
                        }
                      >
                        <span className="text-[14px] font-medium text-[#374151]">
                          {option.label}
                        </span>
                        <div
                          className={cn(
                            "h-4 w-4 rounded-full border",
                            inviteSiteAccessMode === option.key
                              ? "border-[#3F6EE8] bg-[#3F6EE8]"
                              : "border-[#cfd8e3] bg-white",
                          )}
                        />
                      </button>
                    ))}
                  </div>
                </div>
                {inviteSiteAccessMode === "site-groups" ? (
                  <div className="rounded-[14px] border border-[#dfe6ef] bg-white">
                    <div className="border-b border-[#edf1f7] px-5 py-3 text-[14px] font-medium text-[#6b7280]">
                      Select site groups
                    </div>
                    <div className="divide-y divide-[#edf1f7]">
                      {mockSiteGroups.map((group) => (
                        <label
                          key={group}
                          className="flex items-center justify-between px-5 py-4"
                        >
                          <span className="text-[14px] text-[#374151]">{group}</span>
                          <Checkbox
                            checked={selectedSiteGroups.includes(group)}
                            onCheckedChange={() =>
                              toggleListValue(
                                group,
                                selectedSiteGroups,
                                setSelectedSiteGroups,
                              )
                            }
                          />
                        </label>
                      ))}
                    </div>
                  </div>
                ) : null}
                {inviteSiteAccessMode === "sites" ? (
                  <div className="rounded-[14px] border border-[#dfe6ef] bg-white">
                    <div className="border-b border-[#edf1f7] px-5 py-3 text-[14px] font-medium text-[#6b7280]">
                      Select sites
                    </div>
                    <div className="divide-y divide-[#edf1f7]">
                      {mockSites.map((site) => (
                        <label
                          key={site}
                          className="flex items-center justify-between px-5 py-4"
                        >
                          <span className="text-[14px] text-[#374151]">{site}</span>
                          <Checkbox
                            checked={selectedSites.includes(site)}
                            onCheckedChange={() =>
                              toggleListValue(site, selectedSites, setSelectedSites)
                            }
                          />
                        </label>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>

              <div className="rounded-[14px] border border-[#e5edf5] bg-[#f8fbfd] p-5">
                <div className="text-[14px] font-semibold text-[#1f2937]">Target Tracking summary for this role</div>
                <div className="mt-4 grid gap-4 md:grid-cols-3">
                  <InfoPanel title="Visibility" description="Can view all company sites" />
                  <InfoPanel title="Edit scope" description="Can edit only assigned sites" />
                  <InfoPanel title="Financial data" description="Can view financial data for assigned sites only" />
                </div>
                <p className="mt-4 text-[14px] leading-6 text-[#6b7280]">
                  You do not need to configure Targets permissions here. Define them once in the role, then reuse that role for every user who needs the same behavior.
                </p>
              </div>
            </div>
            <SheetFooter className="border-t border-[#dfe6ef] px-8 py-5">
              <Button variant="outline" className="h-[44px] text-[14px]" onClick={() => setActiveSheet(null)}>Cancel</Button>
              <Button className="h-[44px] bg-[#3F6EE8] text-[14px] text-white hover:bg-[#345FD4]">Submit</Button>
            </SheetFooter>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
