import { useState, useEffect } from "react";
import { Save, Edit3, Calendar, Users, Building, Target, DollarSign, FileText, AlertTriangle, Clock, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface ProjectProfileProps {
  isOpen: boolean;
  projectId?: string;
  initialData?: any;
  onClose: () => void;
  onSave?: (data: any) => void;
}

interface StakeholderData {
  role: string;
  name: string;
  email: string;
}

interface ImplementationPartnerData {
  role: string;
  companyName: string;
  contactName: string;
  email: string;
}

export function ProjectProfile({ isOpen, projectId, initialData, onClose, onSave }: ProjectProfileProps) {
  const [isEditing, setIsEditing] = useState(!projectId); // New projects start in edit mode
  const [projectData, setProjectData] = useState({
    name: "",
    location: "",
    phase: "Draft",
    type: "",
    impactValue: "",
    impactMetric: "Withdrawals",
    goals: "",
    description: "",
    capEx: "",
    opExYearly: "",
    paybackPeriod: "",
    netPresentValue: "",
    costExplanation: "",
    riskLevel: "",
    startDate: "",
    endDate: "",
    coBenefits: "",
    stakeholders: [] as StakeholderData[],
    implementationPartners: [] as ImplementationPartnerData[],
    ...initialData
  });

  const [duration, setDuration] = useState("");

  // Calculate duration when dates change
  useEffect(() => {
    if (projectData.startDate && projectData.endDate) {
      const start = new Date(projectData.startDate);
      const end = new Date(projectData.endDate);
      const diffTime = Math.abs(end.getTime() - start.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      const months = Math.floor(diffDays / 30);
      const days = diffDays % 30;
      setDuration(`${months} months, ${days} days`);
    } else {
      setDuration("");
    }
  }, [projectData.startDate, projectData.endDate]);

  const handleInputChange = (field: string, value: any) => {
    setProjectData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const addStakeholder = () => {
    setProjectData(prev => ({
      ...prev,
      stakeholders: [...prev.stakeholders, { role: "", name: "", email: "" }]
    }));
  };

  const updateStakeholder = (index: number, field: string, value: string) => {
    setProjectData(prev => ({
      ...prev,
      stakeholders: prev.stakeholders.map((stakeholder, i) =>
        i === index ? { ...stakeholder, [field]: value } : stakeholder
      )
    }));
  };

  const removeStakeholder = (index: number) => {
    setProjectData(prev => ({
      ...prev,
      stakeholders: prev.stakeholders.filter((_, i) => i !== index)
    }));
  };

  const addImplementationPartner = () => {
    setProjectData(prev => ({
      ...prev,
      implementationPartners: [...prev.implementationPartners, { role: "", companyName: "", contactName: "", email: "" }]
    }));
  };

  const updateImplementationPartner = (index: number, field: string, value: string) => {
    setProjectData(prev => ({
      ...prev,
      implementationPartners: prev.implementationPartners.map((partner, i) =>
        i === index ? { ...partner, [field]: value } : partner
      )
    }));
  };

  const removeImplementationPartner = (index: number) => {
    setProjectData(prev => ({
      ...prev,
      implementationPartners: prev.implementationPartners.filter((_, i) => i !== index)
    }));
  };

  const handleSave = () => {
    if (onSave) {
      onSave(projectData);
    }
    setIsEditing(false);
  };

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent className="!w-[90vw] sm:!w-[80vw] md:!w-[70vw] lg:!w-[60vw] !max-w-[1000px] p-0 overflow-y-auto">
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="border-b border-gray-200 p-6 bg-white sticky top-0 z-10">
            <div className="flex items-center justify-between">
              <div>
                <SheetTitle className="text-xl font-bold text-gray-900">
                  {projectData.name || "New Project"}
                </SheetTitle>
                <SheetDescription className="text-sm text-gray-600">
                  {projectId ? "Project Profile" : "Create New Project"}
                </SheetDescription>
              </div>
              <div className="flex items-center gap-3">
                {projectId && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setIsEditing(!isEditing)}
                    className="flex items-center gap-2"
                  >
                    <Edit3 className="h-4 w-4" />
                    {isEditing ? "Cancel" : "Edit"}
                  </Button>
                )}
                {isEditing && (
                  <Button
                    size="sm"
                    onClick={handleSave}
                    className="flex items-center gap-2 bg-[#3F6EE8] hover:bg-[#345FD4]"
                  >
                    <Save className="h-4 w-4" />
                    Save Project
                  </Button>
                )}
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 p-6 bg-gray-50">
            <div className="lg:col-span-2 w-full space-y-6">
            {/* Basic Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building className="h-5 w-5" />
                  Basic Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <Label htmlFor="name">Project Name *</Label>
                    <Input
                      id="name"
                      value={projectData.name}
                      onChange={(e) => handleInputChange("name", e.target.value)}
                      disabled
                      placeholder="Enter project name"
                    />
                  </div>
                  <div>
                    <Label htmlFor="location">Location</Label>
                    <Select
                      value={projectData.location}
                      onValueChange={(value) => handleInputChange("location", value)}
                      disabled
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select location" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Rio de Janeiro Plant">Rio de Janeiro Plant</SelectItem>
                        <SelectItem value="São Paulo Facility">São Paulo Facility</SelectItem>
                        <SelectItem value="Buenos Aires Plant">Buenos Aires Plant</SelectItem>
                        <SelectItem value="Lima Operations">Lima Operations</SelectItem>
                        <SelectItem value="Bogotá Site">Bogotá Site</SelectItem>
                        <SelectItem value="Monterrey Facility">Monterrey Facility</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="phase">Project Phase</Label>
                    <Select
                      value={projectData.phase}
                      onValueChange={(value) => handleInputChange("phase", value)}
                      disabled
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Draft">Draft</SelectItem>
                        <SelectItem value="Proposed">Proposed</SelectItem>
                        <SelectItem value="Approved">Approved</SelectItem>
                        <SelectItem value="In Progress">In Progress</SelectItem>
                        <SelectItem value="Completed">Completed</SelectItem>
                        <SelectItem value="On hold">On hold</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="type">Type of Project</Label>
                    <Select
                      value={projectData.type}
                      onValueChange={(value) => handleInputChange("type", value)}
                      disabled
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select project type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Water Recycling">Water Recycling</SelectItem>
                        <SelectItem value="Efficiency Improvement">Efficiency Improvement</SelectItem>
                        <SelectItem value="Infrastructure Upgrade">Infrastructure Upgrade</SelectItem>
                        <SelectItem value="Monitoring System">Monitoring System</SelectItem>
                        <SelectItem value="Treatment System">Treatment System</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <Separator />

                <div>
                  <Label htmlFor="description">Project Description</Label>
                  <Textarea
                    id="description"
                    value={projectData.description}
                    onChange={(e) => handleInputChange("description", e.target.value)}
                    disabled
                    placeholder="Describe the project objectives, scope, and implementation details..."
                    rows={4}
                  />
                </div>

                <div>
                  <Label htmlFor="goals">Project Goals</Label>
                  <Textarea
                    id="goals"
                    value={projectData.goals}
                    onChange={(e) => handleInputChange("goals", e.target.value)}
                    disabled
                    placeholder="Define specific, measurable goals for this project..."
                    rows={3}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Impact & Metrics */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  Impact & Metrics
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <Label htmlFor="impactValue">Project Impact Value</Label>
                    <Input
                      id="impactValue"
                      type="number"
                      value={projectData.impactValue}
                      onChange={(e) => handleInputChange("impactValue", e.target.value)}
                      disabled
                      placeholder="Enter impact value"
                    />
                  </div>
                  <div>
                    <Label htmlFor="impactMetric">Project Impact Metric</Label>
                    <Select
                      value={projectData.impactMetric}
                      onValueChange={(value) => handleInputChange("impactMetric", value)}
                      disabled
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Withdrawals">Withdrawals</SelectItem>
                        <SelectItem value="Discharges">Discharges</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="coBenefits">Co-benefits</Label>
                    <Select
                      value={projectData.coBenefits}
                      onValueChange={(value) => handleInputChange("coBenefits", value)}
                      disabled
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select co-benefits" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Energy Savings">Energy Savings</SelectItem>
                        <SelectItem value="Cost Reduction">Cost Reduction</SelectItem>
                        <SelectItem value="Environmental Impact">Environmental Impact</SelectItem>
                        <SelectItem value="Operational Efficiency">Operational Efficiency</SelectItem>
                        <SelectItem value="Regulatory Compliance">Regulatory Compliance</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="riskLevel">Risk Level</Label>
                    <Select
                      value={projectData.riskLevel}
                      onValueChange={(value) => handleInputChange("riskLevel", value)}
                      disabled
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select risk level" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Low">Low</SelectItem>
                        <SelectItem value="Medium">Medium</SelectItem>
                        <SelectItem value="High">High</SelectItem>
                        <SelectItem value="Critical">Critical</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Financial Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5" />
                  Financial Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <Label htmlFor="capEx">CapEx (USD)</Label>
                    <Input
                      id="capEx"
                      type="number"
                      value={projectData.capEx}
                      onChange={(e) => handleInputChange("capEx", e.target.value)}
                      disabled
                      placeholder="Enter capital expenditure"
                    />
                  </div>
                  <div>
                    <Label htmlFor="opExYearly">OpEx Yearly (USD)</Label>
                    <Input
                      id="opExYearly"
                      type="number"
                      value={projectData.opExYearly}
                      onChange={(e) => handleInputChange("opExYearly", e.target.value)}
                      disabled
                      placeholder="Enter yearly operational expenditure"
                    />
                  </div>
                  <div>
                    <Label htmlFor="paybackPeriod">Payback Period (years)</Label>
                    <Input
                      id="paybackPeriod"
                      type="number"
                      step="0.1"
                      value={projectData.paybackPeriod}
                      onChange={(e) => handleInputChange("paybackPeriod", e.target.value)}
                      disabled
                      placeholder="Enter payback period"
                    />
                  </div>
                  <div>
                    <Label htmlFor="netPresentValue">Net Present Value (USD)</Label>
                    <Input
                      id="netPresentValue"
                      type="number"
                      value={projectData.netPresentValue}
                      onChange={(e) => handleInputChange("netPresentValue", e.target.value)}
                      disabled
                      placeholder="Enter net present value"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="costExplanation">Explanation of Cost</Label>
                  <Textarea
                    id="costExplanation"
                    value={projectData.costExplanation}
                    onChange={(e) => handleInputChange("costExplanation", e.target.value)}
                    disabled
                    placeholder="Provide detailed breakdown and justification of costs..."
                    rows={4}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Timeline */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5" />
                  Timeline
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <Label htmlFor="startDate">Start Date</Label>
                    <Input
                      id="startDate"
                      type="date"
                      value={projectData.startDate}
                      onChange={(e) => handleInputChange("startDate", e.target.value)}
                      disabled
                    />
                  </div>
                  <div>
                    <Label htmlFor="endDate">End Date</Label>
                    <Input
                      id="endDate"
                      type="date"
                      value={projectData.endDate}
                      onChange={(e) => handleInputChange("endDate", e.target.value)}
                      disabled
                    />
                  </div>
                  <div>
                    <Label htmlFor="duration">Duration</Label>
                    <Input
                      id="duration"
                      value={duration}
                      disabled
                      placeholder="Calculated automatically"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Status Card */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Project Status</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Phase</span>
                  <Badge variant="secondary">{projectData.phase}</Badge>
                </div>
                {projectData.riskLevel && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Risk Level</span>
                    <Badge
                      variant="outline"
                      className={
                        projectData.riskLevel === "Low" ? "border-green-200 text-green-700" :
                        projectData.riskLevel === "Medium" ? "border-yellow-200 text-yellow-700" :
                        projectData.riskLevel === "High" ? "border-orange-200 text-orange-700" :
                        "border-red-200 text-red-700"
                      }
                    >
                      {projectData.riskLevel}
                    </Badge>
                  </div>
                )}
                {projectData.type && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Type</span>
                    <span className="text-sm font-medium">{projectData.type}</span>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Stakeholders */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <Users className="h-5 w-5" />
                    Stakeholders
                  </span>
                  {isEditing && (
                    <Button size="sm" onClick={addStakeholder}>
                      <Users className="h-4 w-4 mr-1" />
                      Add
                    </Button>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {projectData.stakeholders.length === 0 ? (
                  <p className="text-sm text-gray-500">No stakeholders added yet.</p>
                ) : (
                  projectData.stakeholders.map((stakeholder, index) => (
                    <div key={index} className="space-y-2 p-3 border rounded-lg">
                      {isEditing ? (
                        <>
                          <Input
                            placeholder="Role"
                            value={stakeholder.role}
                            onChange={(e) => updateStakeholder(index, "role", e.target.value)}
                          />
                          <Input
                            placeholder="Name"
                            value={stakeholder.name}
                            onChange={(e) => updateStakeholder(index, "name", e.target.value)}
                          />
                          <Input
                            placeholder="Email"
                            type="email"
                            value={stakeholder.email}
                            onChange={(e) => updateStakeholder(index, "email", e.target.value)}
                          />
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => removeStakeholder(index)}
                          >
                            Remove
                          </Button>
                        </>
                      ) : (
                        <>
                          <div className="flex justify-between">
                            <span className="font-medium">{stakeholder.role}</span>
                          </div>
                          <div className="text-sm text-gray-600">{stakeholder.name}</div>
                          <div className="text-sm text-gray-500">{stakeholder.email}</div>
                        </>
                      )}
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            {/* Implementation Partners */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <Building className="h-5 w-5" />
                    Implementation Partners
                  </span>
                  {isEditing && (
                    <Button size="sm" onClick={addImplementationPartner}>
                      <Building className="h-4 w-4 mr-1" />
                      Add
                    </Button>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {projectData.implementationPartners.length === 0 ? (
                  <p className="text-sm text-gray-500">No implementation partners added yet.</p>
                ) : (
                  projectData.implementationPartners.map((partner, index) => (
                    <div key={index} className="space-y-2 p-3 border rounded-lg">
                      {isEditing ? (
                        <>
                          <Input
                            placeholder="Role"
                            value={partner.role}
                            onChange={(e) => updateImplementationPartner(index, "role", e.target.value)}
                          />
                          <Input
                            placeholder="Company Name"
                            value={partner.companyName}
                            onChange={(e) => updateImplementationPartner(index, "companyName", e.target.value)}
                          />
                          <Input
                            placeholder="Contact Name"
                            value={partner.contactName}
                            onChange={(e) => updateImplementationPartner(index, "contactName", e.target.value)}
                          />
                          <Input
                            placeholder="Email"
                            type="email"
                            value={partner.email}
                            onChange={(e) => updateImplementationPartner(index, "email", e.target.value)}
                          />
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => removeImplementationPartner(index)}
                          >
                            Remove
                          </Button>
                        </>
                      ) : (
                        <>
                          <div className="flex justify-between">
                            <span className="font-medium">{partner.role}</span>
                          </div>
                          <div className="text-sm font-medium text-gray-800">{partner.companyName}</div>
                          <div className="text-sm text-gray-600">{partner.contactName}</div>
                          <div className="text-sm text-gray-500">{partner.email}</div>
                        </>
                      )}
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
