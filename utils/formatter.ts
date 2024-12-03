export function formatCurrency(cents: number): string {
    return `$ ${cents / 100}`;
}