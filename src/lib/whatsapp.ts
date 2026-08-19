export function normalizePhone(value: string | null | undefined): string {
  if (!value) return "";
  return value.replace(/[^\d]/g, "");
}

export function buildWhatsAppLink(
  phone: string | null | undefined,
  message: string
): string {
  const number = normalizePhone(phone);
  if (!number) return "";
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

export function buildProductEnquiryMessage(productName: string): string {
  return `Hi, I am interested in ${productName}. Please share more details.`;
}

export function buildGeneralEnquiryMessage(businessName: string): string {
  return `Hi ${businessName}, I would like to know more about your products.`;
}

export function buildPhoneLink(phone: string | null | undefined): string {
  const number = normalizePhone(phone);
  return number ? `tel:${number}` : "";
}