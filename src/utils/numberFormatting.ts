export type NumericSemanticType = 'plain' | 'currency' | 'percentage';

const compactFormatter = new Intl.NumberFormat(undefined, {
  notation: 'compact',
  maximumFractionDigits: 2,
});

const fullFormatter = new Intl.NumberFormat(undefined, {
  maximumFractionDigits: 2,
});

const trimTrailingZeros = (value: string) => value.replace(/\.0+$|(?<=\.[0-9]*[1-9])0+$/g, '');

export const formatFullNumber = (value: number) => {
  return trimTrailingZeros(fullFormatter.format(value));
};

export const formatCompactNumber = (value: number) => {
  const formatted = compactFormatter.format(value).replace('K', 'K').replace('M', 'M').replace('B', 'B');
  return trimTrailingZeros(formatted);
};

export const formatValueBySemantic = (
  value: number,
  semanticType: NumericSemanticType = 'plain',
  mode: 'full' | 'compact' = 'full'
) => {
  const base = mode === 'compact' ? formatCompactNumber(value) : formatFullNumber(value);
  if (semanticType === 'currency') return `£${base}`;
  if (semanticType === 'percentage') return `${base}%`;
  return base;
};

export const formatAxisValue = (value: number, semanticType: NumericSemanticType = 'plain') => {
  return formatValueBySemantic(value, semanticType, 'compact');
};

export const formatTooltipValue = (value: number, semanticType: NumericSemanticType = 'plain') => {
  return formatValueBySemantic(value, semanticType, 'full');
};
