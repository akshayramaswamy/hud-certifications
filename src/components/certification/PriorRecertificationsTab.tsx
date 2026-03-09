import { useState, useEffect } from "react";
import {
  Check,
  ChevronRight,
  ChevronUp,
  FileText,
  Download,
  Eye,
  Users,
  Wallet,
  CreditCard,
  Home,
  X,
  Calendar,
  Loader2,
  ArrowRightLeft,
  ClipboardList,
} from "lucide-react";
import { usePriorRecertifications } from "@/hooks/usePriorRecertifications";
import { CertificationComparison } from "./comparison";

const PriorRecertificationsTab = () => {
  const {
    recertifications,
    selectedRecert,
    selectRecert,
    clearSelection,
    generatePdf,
    generateTicPdf,
    generateQuestionnairePdf,
    isGeneratingPdf,
    isReductoEnabled,
  } = usePriorRecertifications();

  const [expandedSections, setExpandedSections] = useState<string[]>(["household"]);
  const [showPdfViewer, setShowPdfViewer] = useState(false);
  const [currentPdfUrl, setCurrentPdfUrl] = useState<string | null>(null);
  const [currentPdfType, setCurrentPdfType] = useState<'tic' | 'questionnaire'>('tic');

  // Comparison state
  const [showComparison, setShowComparison] = useState(false);
  const [comparisonRecertId, setComparisonRecertId] = useState<string | null>(null);

  const toggleSection = (section: string) => {
    setExpandedSections(prev =>
      prev.includes(section) ? prev.filter(s => s !== section) : [...prev, section]
    );
  };

  const getStatusBadge = (status: string) => {
    if (status === "Approved") {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-status-new/10 px-2 py-0.5 text-xs font-medium text-status-new">
          <Check className="h-3 w-3" />
          Approved
        </span>
      );
    }
    return (
      <span className="text-xs font-medium text-muted-foreground">{status}</span>
    );
  };

  const handleViewTic = async (id: string) => {
    selectRecert(id);
    setCurrentPdfType('tic');
    const url = await generateTicPdf(id);
    if (url) {
      setCurrentPdfUrl(url);
      setShowPdfViewer(true);
    }
  };

  const handleViewQuestionnaire = async (id: string) => {
    selectRecert(id);
    setCurrentPdfType('questionnaire');
    const url = await generateQuestionnairePdf(id);
    if (url) {
      setCurrentPdfUrl(url);
      setShowPdfViewer(true);
    }
  };

  const handleViewPdf = async (id: string) => {
    await handleViewTic(id);
  };

  const handleClosePdfViewer = () => {
    setShowPdfViewer(false);
    setCurrentPdfUrl(null);
  };

  const handleDownload = () => {
    if (selectedRecert && currentPdfUrl) {
      const link = document.createElement("a");
      link.href = currentPdfUrl;
      const suffix = currentPdfType === 'questionnaire' ? '_questionnaire' : '_tic';
      const baseName = selectedRecert.fileName.replace('.pdf', '');
      link.download = `${baseName}${suffix}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const handleCompare = (id: string) => {
    setComparisonRecertId(id);
    setShowComparison(true);
  };

  const handleCloseComparison = () => {
    setShowComparison(false);
    setComparisonRecertId(null);
  };

  return (
    <div className="p-4">
      {/* Comparison Modal */}
      {showComparison && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-4xl max-h-[90vh] overflow-hidden">
            <CertificationComparison
              selectedRecertId={comparisonRecertId}
              onClose={handleCloseComparison}
              onSelectRecert={(id) => setComparisonRecertId(id)}
            />
          </div>
        </div>
      )}

      <div className="flex gap-4">
        {/* Left: History Table */}
        <div className={`${selectedRecert ? "w-1/2" : "w-full"} space-y-4`}>
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-foreground">Recertification History</h2>
            <div className="flex items-center gap-2">
              {isReductoEnabled && (
                <span className="text-xs text-green-600 bg-green-100 px-2 py-0.5 rounded-full">
                  Reducto AI
                </span>
              )}
              <span className="text-xs text-muted-foreground">{recertifications.length} records</span>
            </div>
          </div>

          <div className="rounded border border-border bg-card">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-table-header">
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Effective Date</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Type</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Program</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-muted-foreground">Household</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-muted-foreground">Total Income</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Status</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {recertifications.map((recert) => (
                  <tr
                    key={recert.id}
                    className={`border-b border-border last:border-b-0 cursor-pointer hover:bg-muted/50 ${
                      selectedRecert?.id === recert.id ? "bg-muted/30" : ""
                    }`}
                    onClick={() => selectRecert(recert.id)}
                  >
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium text-foreground">{recert.effectiveDate}</span>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-muted-foreground">{recert.type}</td>
                    <td className="px-4 py-4 text-muted-foreground">{recert.program}</td>
                    <td className="px-4 py-4 text-center text-muted-foreground">{recert.householdSize}</td>
                    <td className="px-4 py-4 text-right font-medium text-foreground">
                      ${recert.totalIncome.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </td>
                    <td className="px-4 py-4">{getStatusBadge(recert.status)}</td>
                    <td className="px-4 py-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        {/* Compare button */}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleCompare(recert.id);
                          }}
                          className="flex items-center gap-1 rounded px-2 py-1 text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-muted"
                          title="Compare with current"
                        >
                          <ArrowRightLeft className="h-3 w-3" />
                          Compare
                        </button>
                        {/* View TIC */}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleViewTic(recert.id);
                          }}
                          disabled={recert.isGeneratingTic || isGeneratingPdf}
                          className="flex items-center gap-1 rounded px-2 py-1 text-xs font-medium text-link hover:underline disabled:opacity-50"
                          title="View TIC"
                        >
                          {recert.isGeneratingTic ? (
                            <Loader2 className="h-3 w-3 animate-spin" />
                          ) : (
                            <FileText className="h-3 w-3" />
                          )}
                          TIC
                        </button>
                        {/* View Questionnaire */}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleViewQuestionnaire(recert.id);
                          }}
                          disabled={recert.isGeneratingQuestionnaire || isGeneratingPdf}
                          className="flex items-center gap-1 rounded px-2 py-1 text-xs font-medium text-link hover:underline disabled:opacity-50"
                          title="View Questionnaire"
                        >
                          {recert.isGeneratingQuestionnaire ? (
                            <Loader2 className="h-3 w-3 animate-spin" />
                          ) : (
                            <ClipboardList className="h-3 w-3" />
                          )}
                          Q
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: Document Viewer Panel */}
        {selectedRecert && (
          <div className="w-1/2 rounded border border-border bg-card">
            {/* Panel Header */}
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
              <div className="flex items-center gap-2">
                {currentPdfType === 'questionnaire' ? (
                  <ClipboardList className="h-4 w-4 text-primary" />
                ) : (
                  <FileText className="h-4 w-4 text-primary" />
                )}
                <span className="text-sm font-medium text-foreground">
                  {currentPdfType === 'questionnaire' ? 'Questionnaire' : 'TIC'} - {selectedRecert.effectiveDate}
                </span>
              </div>
              <div className="flex items-center gap-2">
                {currentPdfUrl && (
                  <button
                    onClick={handleDownload}
                    className="flex items-center gap-1 rounded px-2 py-1 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
                  >
                    <Download className="h-3 w-3" />
                    Download
                  </button>
                )}
                <button
                  onClick={() => {
                    clearSelection();
                    handleClosePdfViewer();
                  }}
                  className="flex h-6 w-6 items-center justify-center rounded hover:bg-muted"
                >
                  <X className="h-4 w-4 text-muted-foreground" />
                </button>
              </div>
            </div>

            {/* PDF Viewer or Extracted Data */}
            {showPdfViewer && currentPdfUrl ? (
              <div className="h-[600px] w-full">
                <iframe
                  src={currentPdfUrl}
                  className="h-full w-full border-0"
                  title={`PDF Viewer - ${selectedRecert.fileName}`}
                />
              </div>
            ) : (
              <div className="max-h-[600px] overflow-y-auto p-4">
                <div className="space-y-2">
                  {/* Household Composition */}
                  <div className="rounded border border-border">
                    <button
                      onClick={() => toggleSection("household")}
                      className="flex w-full items-center justify-between px-4 py-3 text-left hover:bg-muted/30"
                    >
                      <div className="flex items-center gap-2">
                        <Users className="h-4 w-4 text-primary" />
                        <span className="text-sm font-medium text-foreground">Household Composition</span>
                        <span className="text-xs text-muted-foreground">
                          ({selectedRecert.extractedData.household.length} members)
                        </span>
                      </div>
                      {expandedSections.includes("household") ? (
                        <ChevronUp className="h-4 w-4 text-muted-foreground" />
                      ) : (
                        <ChevronRight className="h-4 w-4 text-muted-foreground" />
                      )}
                    </button>
                    {expandedSections.includes("household") && (
                      <div className="border-t border-border bg-muted/10 p-3">
                        <table className="w-full text-sm">
                          <thead>
                            <tr className="text-left text-xs text-muted-foreground">
                              <th className="pb-2">Member</th>
                              <th className="pb-2">Relationship</th>
                              <th className="pb-2">DOB</th>
                              <th className="pb-2">Student Status</th>
                            </tr>
                          </thead>
                          <tbody>
                            {selectedRecert.extractedData.household.map((member, idx) => (
                              <tr key={idx} className="border-t border-border/50">
                                <td className="py-2 font-medium text-foreground">{member.name}</td>
                                <td className="py-2 text-muted-foreground">{member.relationship}</td>
                                <td className="py-2 text-muted-foreground">{member.dob}</td>
                                <td className="py-2 text-muted-foreground">{member.studentStatus}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>

                  {/* Income */}
                  <div className="rounded border border-border">
                    <button
                      onClick={() => toggleSection("income")}
                      className="flex w-full items-center justify-between px-4 py-3 text-left hover:bg-muted/30"
                    >
                      <div className="flex items-center gap-2">
                        <Wallet className="h-4 w-4 text-primary" />
                        <span className="text-sm font-medium text-foreground">Income</span>
                        <span className="text-xs text-muted-foreground">
                          (Total: ${selectedRecert.extractedData.income.total.toLocaleString(undefined, { minimumFractionDigits: 2 })})
                        </span>
                      </div>
                      {expandedSections.includes("income") ? (
                        <ChevronUp className="h-4 w-4 text-muted-foreground" />
                      ) : (
                        <ChevronRight className="h-4 w-4 text-muted-foreground" />
                      )}
                    </button>
                    {expandedSections.includes("income") && (
                      <div className="border-t border-border bg-muted/10 p-3">
                        {selectedRecert.extractedData.income.sources.length > 0 ? (
                          <div className="space-y-2">
                            {selectedRecert.extractedData.income.sources.map((source, idx) => (
                              <div key={idx} className="flex items-center justify-between rounded bg-background px-3 py-2">
                                <div>
                                  <p className="text-sm font-medium text-foreground">{source.type}</p>
                                  <p className="text-xs text-muted-foreground">{source.member} • {source.source}</p>
                                </div>
                                <span className="text-sm font-semibold text-foreground">
                                  ${source.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                </span>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-sm text-muted-foreground">No income sources reported.</p>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Assets */}
                  <div className="rounded border border-border">
                    <button
                      onClick={() => toggleSection("assets")}
                      className="flex w-full items-center justify-between px-4 py-3 text-left hover:bg-muted/30"
                    >
                      <div className="flex items-center gap-2">
                        <CreditCard className="h-4 w-4 text-primary" />
                        <span className="text-sm font-medium text-foreground">Assets</span>
                        {selectedRecert.extractedData.assets.selfCertifiedUnder5000 && (
                          <span className="text-xs text-muted-foreground">(Self-certified under $5,000)</span>
                        )}
                      </div>
                      {expandedSections.includes("assets") ? (
                        <ChevronUp className="h-4 w-4 text-muted-foreground" />
                      ) : (
                        <ChevronRight className="h-4 w-4 text-muted-foreground" />
                      )}
                    </button>
                    {expandedSections.includes("assets") && (
                      <div className="border-t border-border bg-muted/10 p-3">
                        {selectedRecert.extractedData.assets.items.length > 0 ? (
                          <div className="space-y-2">
                            {selectedRecert.extractedData.assets.items.map((asset, idx) => (
                              <div key={idx} className="flex items-center justify-between rounded bg-background px-3 py-2">
                                <div>
                                  <p className="text-sm font-medium text-foreground">{asset.type}</p>
                                  <p className="text-xs text-muted-foreground">{asset.member} • {asset.source}</p>
                                </div>
                                <div className="text-right">
                                  <p className="text-sm font-semibold text-foreground">
                                    ${asset.value.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                  </p>
                                  <p className="text-xs text-muted-foreground">
                                    ${asset.annualIncome.toLocaleString(undefined, { minimumFractionDigits: 2 })}/yr income
                                  </p>
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-sm text-muted-foreground">No assets reported.</p>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Unit & Rent Details */}
                  <div className="rounded border border-border">
                    <button
                      onClick={() => toggleSection("unit")}
                      className="flex w-full items-center justify-between px-4 py-3 text-left hover:bg-muted/30"
                    >
                      <div className="flex items-center gap-2">
                        <Home className="h-4 w-4 text-primary" />
                        <span className="text-sm font-medium text-foreground">Unit & Rent Details</span>
                        <span className="text-xs text-muted-foreground">
                          (Unit {selectedRecert.extractedData.unit.number})
                        </span>
                      </div>
                      {expandedSections.includes("unit") ? (
                        <ChevronUp className="h-4 w-4 text-muted-foreground" />
                      ) : (
                        <ChevronRight className="h-4 w-4 text-muted-foreground" />
                      )}
                    </button>
                    {expandedSections.includes("unit") && (
                      <div className="border-t border-border bg-muted/10 p-3">
                        <div className="grid grid-cols-2 gap-3">
                          <div className="rounded bg-background px-3 py-2">
                            <p className="text-xs text-muted-foreground">Unit Number</p>
                            <p className="text-sm font-medium text-foreground">{selectedRecert.extractedData.unit.number}</p>
                          </div>
                          <div className="rounded bg-background px-3 py-2">
                            <p className="text-xs text-muted-foreground">Bedrooms</p>
                            <p className="text-sm font-medium text-foreground">{selectedRecert.extractedData.unit.bedrooms} BR</p>
                          </div>
                          <div className="rounded bg-background px-3 py-2">
                            <p className="text-xs text-muted-foreground">Tenant Rent</p>
                            <p className="text-sm font-medium text-foreground">
                              ${selectedRecert.extractedData.unit.tenantRent.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                            </p>
                          </div>
                          <div className="rounded bg-background px-3 py-2">
                            <p className="text-xs text-muted-foreground">Utility Allowance</p>
                            <p className="text-sm font-medium text-foreground">
                              ${selectedRecert.extractedData.unit.utilityAllowance.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                            </p>
                          </div>
                          <div className="col-span-2 rounded bg-background px-3 py-2">
                            <p className="text-xs text-muted-foreground">Rental Assistance</p>
                            <p className="text-sm font-medium text-foreground">
                              ${selectedRecert.extractedData.unit.rentalAssistance.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Action buttons */}
                <div className="mt-4 flex justify-center gap-2">
                  <button
                    onClick={() => handleViewTic(selectedRecert.id)}
                    disabled={isGeneratingPdf}
                    className="flex items-center gap-2 rounded border border-primary px-4 py-2 text-sm font-medium text-primary hover:bg-primary/5 disabled:opacity-50"
                  >
                    {isGeneratingPdf && currentPdfType === 'tic' ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <FileText className="h-4 w-4" />
                    )}
                    View TIC
                  </button>
                  <button
                    onClick={() => handleViewQuestionnaire(selectedRecert.id)}
                    disabled={isGeneratingPdf}
                    className="flex items-center gap-2 rounded border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-muted disabled:opacity-50"
                  >
                    {isGeneratingPdf && currentPdfType === 'questionnaire' ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <ClipboardList className="h-4 w-4" />
                    )}
                    View Questionnaire
                  </button>
                  <button
                    onClick={() => handleCompare(selectedRecert.id)}
                    className="flex items-center gap-2 rounded border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-muted"
                  >
                    <ArrowRightLeft className="h-4 w-4" />
                    Compare
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default PriorRecertificationsTab;
