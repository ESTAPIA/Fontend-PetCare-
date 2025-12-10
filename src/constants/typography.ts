export const fontSizes = {
  small: {
    title: 24,
    heading: 20,
    subheading: 16,
    body: 14,
    caption: 12,
    button: 14,
  },
  medium: {
    title: 28,
    heading: 24,
    subheading: 18,
    body: 16,
    caption: 14,
    button: 16,
  },
  large: {
    title: 32,
    heading: 28,
    subheading: 20,
    body: 18,
    caption: 16,
    button: 18,
  },
};

export type FontSize = 'small' | 'medium' | 'large';

export const getFontSizes = (size: FontSize) => fontSizes[size];
