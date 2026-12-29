// Some keyboards type a decimal comma.
export const toNumber = (text: string) => Number(text.replace(',', '.'));
