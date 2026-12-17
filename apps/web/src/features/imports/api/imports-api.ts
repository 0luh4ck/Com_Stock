import { importResultSchema } from '@stock/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { uploadFile } from '@/lib/api/upload';

export function useImportCatalogue() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (file: File) =>
      uploadFile(
        `/imports/products?filename=${encodeURIComponent(file.name)}`,
        file,
        importResultSchema,
      ),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['products'] }),
  });
}
