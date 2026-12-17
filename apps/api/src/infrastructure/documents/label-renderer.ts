import { toBuffer } from 'bwip-js/node';
import type { LabelType } from '@stock/shared';
import type { LabelRenderer } from '../../domain/documents/document-ports.js';

const SYMBOLOGIES: Readonly<Record<LabelType, string>> = { CODE128: 'code128', QR: 'qrcode' };

export function createLabelRenderer(): LabelRenderer {
  return {
    render: async (subject, type) => {
      const png = await toBuffer({
        bcid: SYMBOLOGIES[type],
        text: subject.text,
        scale: 3,
        height: 12,
        includetext: type === 'CODE128',
        textxalign: 'center',
      });
      const fileName = `etiquette-${subject.text}-${type.toLowerCase()}.png`;
      return { fileName, contentType: 'image/png', content: new Uint8Array(png) };
    },
  };
}
