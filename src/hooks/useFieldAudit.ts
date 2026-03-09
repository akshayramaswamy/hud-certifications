// useFieldAudit Hook
// Provides field-level audit data, selection state, evidence linking, and field override system

import { useState, useCallback, useMemo, useEffect } from "react";
import { buildFieldAuditData, FieldAuditData, AuditField } from "@/data/field-audit-data";

export interface FieldOverride {
  originalValue: number;
  overrideValue: number;
  note: string;
}

interface UseFieldAuditReturn {
  auditData: FieldAuditData;
  selectedFieldId: string | null;
  selectedField: AuditField | null;
  selectField: (fieldId: string | null) => void;
  // Evidence viewer state
  evidenceDocFormId: string | null;
  openEvidence: (formId: string) => void;
  closeEvidence: () => void;
  // Field navigation
  nextField: () => void;
  prevField: () => void;
  fieldIndex: number;
  fieldCount: number;
  // Field overrides
  fieldOverrides: Map<string, FieldOverride>;
  itemOverrides: Map<string, FieldOverride>;
  overrideField: (fieldId: string, value: number, note: string) => void;
  overrideItem: (itemId: string, value: number, note: string) => void;
  clearOverride: (id: string) => void;
  clearAllOverrides: () => void;
  overrideCount: number;
}

export function useFieldAudit(certificationId: string = "489"): UseFieldAuditReturn {
  const auditData = useMemo(() => buildFieldAuditData(certificationId), [certificationId]);

  const [selectedFieldId, setSelectedFieldId] = useState<string | null>(null);
  const [evidenceDocFormId, setEvidenceDocFormId] = useState<string | null>(null);
  const [fieldOverrides, setFieldOverrides] = useState<Map<string, FieldOverride>>(new Map());
  const [itemOverrides, setItemOverrides] = useState<Map<string, FieldOverride>>(new Map());

  // Reset state when certificationId changes
  useEffect(() => {
    setSelectedFieldId(null);
    setEvidenceDocFormId(null);
    setFieldOverrides(new Map());
    setItemOverrides(new Map());
  }, [certificationId]);

  // Fields that have items (navigable fields)
  const navigableFields = useMemo(
    () => auditData.fields.filter((f) => f.items.length > 0 || f.id === "total-income"),
    [auditData.fields]
  );

  const selectedField = useMemo(
    () => auditData.fields.find((f) => f.id === selectedFieldId) || null,
    [auditData.fields, selectedFieldId]
  );

  const fieldIndex = useMemo(
    () => (selectedFieldId ? navigableFields.findIndex((f) => f.id === selectedFieldId) : -1),
    [navigableFields, selectedFieldId]
  );

  const selectField = useCallback((fieldId: string | null) => {
    setSelectedFieldId(fieldId);
    // Close evidence when switching fields
    setEvidenceDocFormId(null);
  }, []);

  const openEvidence = useCallback((formId: string) => {
    setEvidenceDocFormId(formId);
  }, []);

  const closeEvidence = useCallback(() => {
    setEvidenceDocFormId(null);
  }, []);

  const nextField = useCallback(() => {
    if (fieldIndex < navigableFields.length - 1) {
      setSelectedFieldId(navigableFields[fieldIndex + 1].id);
      setEvidenceDocFormId(null);
    }
  }, [fieldIndex, navigableFields]);

  const prevField = useCallback(() => {
    if (fieldIndex > 0) {
      setSelectedFieldId(navigableFields[fieldIndex - 1].id);
      setEvidenceDocFormId(null);
    }
  }, [fieldIndex, navigableFields]);

  // Override callbacks
  const overrideField = useCallback((fieldId: string, value: number, note: string) => {
    const field = auditData.fields.find((f) => f.id === fieldId);
    if (!field) return;
    setFieldOverrides((prev) => {
      const next = new Map(prev);
      next.set(fieldId, { originalValue: field.formValue, overrideValue: value, note });
      return next;
    });
  }, [auditData.fields]);

  const overrideItem = useCallback((itemId: string, value: number, note: string) => {
    let originalValue = 0;
    for (const field of auditData.fields) {
      const item = field.items.find((i) => i.id === itemId);
      if (item) {
        originalValue = item.annualAmount;
        break;
      }
    }
    setItemOverrides((prev) => {
      const next = new Map(prev);
      next.set(itemId, { originalValue, overrideValue: value, note });
      return next;
    });
  }, [auditData.fields]);

  const clearOverride = useCallback((id: string) => {
    setFieldOverrides((prev) => {
      const next = new Map(prev);
      next.delete(id);
      return next;
    });
    setItemOverrides((prev) => {
      const next = new Map(prev);
      next.delete(id);
      return next;
    });
  }, []);

  const clearAllOverrides = useCallback(() => {
    setFieldOverrides(new Map());
    setItemOverrides(new Map());
  }, []);

  const overrideCount = fieldOverrides.size + itemOverrides.size;

  return {
    auditData,
    selectedFieldId,
    selectedField,
    selectField,
    evidenceDocFormId,
    openEvidence,
    closeEvidence,
    nextField,
    prevField,
    fieldIndex,
    fieldCount: navigableFields.length,
    fieldOverrides,
    itemOverrides,
    overrideField,
    overrideItem,
    clearOverride,
    clearAllOverrides,
    overrideCount,
  };
}
