// Names can contain characters like "&" that break URLs unless encoded.
export const customerImage = (name: string) =>
  `/${encodeURIComponent(name)}.png`;

export const orderImage = (name: string) =>
  `/${encodeURIComponent(name)}_Order.png`;
