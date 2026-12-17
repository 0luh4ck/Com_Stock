import type { UpdateParty } from '@stock/shared';
import type { Prisma } from '../../generated/prisma/client.js';

export function toPartyUpdate(patch: UpdateParty): Prisma.PartyUpdateInput {
  return {
    ...(patch.name === undefined ? {} : { name: patch.name }),
    ...(patch.email === undefined ? {} : { email: patch.email }),
    ...(patch.phone === undefined ? {} : { phone: patch.phone }),
    ...(patch.currencyCode === undefined
      ? {}
      : {
          currency:
            patch.currencyCode === null
              ? { disconnect: true }
              : { connect: { code: patch.currencyCode } },
        }),
  };
}
