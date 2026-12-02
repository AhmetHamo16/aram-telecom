// Builds the device part of the `specs` payload from the form state.
export function deviceSpecsPayload(form) {
  const text = (value) => String(value ?? '').trim() || undefined;
  return {
    model: text(form.model),
    warranty: text(form.warranty),
    batteryHealth: form.batteryHealth === '' || form.batteryHealth == null ? undefined : Number(form.batteryHealth),
    platform: text(form.platform),
    edition: text(form.edition),
    boxContents: text(form.boxContents),
    origin: text(form.origin),
    weight: form.weight ? Number(form.weight) : undefined,
  };
}
