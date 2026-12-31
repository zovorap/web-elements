/** The contrast between two colors, from 1 to 21, as WCAG defines it. */
export function contrast(...colors: string[]) {
  const context = document.createElement('canvas').getContext('2d')!;

  const [light, dark] = colors
    .map(color => {
      // Reads the painted pixel, because browsers write mixed colors in several notations.
      context.fillStyle = color;
      context.fillRect(0, 0, 1, 1);
      const [red, green, blue] = [...context.getImageData(0, 0, 1, 1).data].map(
        part => {
          const value = part / 255;

          return value <= 0.04045
            ? value / 12.92
            : ((value + 0.055) / 1.055) ** 2.4;
        },
      );

      return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
    })
    .sort((a, b) => b - a);

  return (light + 0.05) / (dark + 0.05);
}
