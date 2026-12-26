/** Bỏ dấu tiếng Việt và viết thường, để gõ "sanh" vẫn tìm ra "Sảnh" */
export const normalizeText = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .trim();

export const matchesText = (query: string, ...fields: (string | null | undefined)[]) => {
  const words = normalizeText(query).split(/\s+/).filter(Boolean);
  const haystack = normalizeText(fields.filter(Boolean).join(" "));
  return words.every((w) => haystack.includes(w));
};
