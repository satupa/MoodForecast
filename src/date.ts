export function formatDate(input: string): string {
  const datePart = input.split("T")[0]; 
  const [yyyy, mm, dd] = datePart.split("-");
  return `${dd}/${mm}/${yyyy}`;
}
