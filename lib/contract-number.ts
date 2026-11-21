import { prisma } from "@/lib/prisma";

/** Next sequential contract number, shared by creation and "new version". */
export async function nextContractNumber(): Promise<string> {
  const year = new Date().getFullYear();
  const latest = await prisma.contract.findFirst({
    where: { number: { startsWith: `CTR-${year}-` } },
    orderBy: { number: "desc" },
    select: { number: true },
  });
  const last = latest ? Number(latest.number.split("-")[2]) : 0;
  return `CTR-${year}-${String((Number.isFinite(last) ? last : 0) + 1).padStart(4, "0")}`;
}
