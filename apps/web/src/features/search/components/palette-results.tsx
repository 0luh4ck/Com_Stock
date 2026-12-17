import { Boxes, MapPin } from 'lucide-react';
import { CommandEmpty } from '@/components/ui/command';
import { useGoTo } from '../hooks/use-go-to';
import { useGlobalSearch } from '../hooks/use-global-search';
import { SearchResults } from './search-results';

interface PaletteResultsProps {
  readonly text: string;
  readonly onClose: (open: boolean) => void;
}

export function PaletteResults({ text, onClose }: PaletteResultsProps) {
  const { products, locations } = useGlobalSearch(text);
  const go = useGoTo(onClose);
  const productsGo = go('/produits');
  const locationsGo = go('/emplacements');
  return (
    <>
      <CommandEmpty>Aucun résultat.</CommandEmpty>
      <SearchResults heading="Produits" icon={Boxes} results={products} onSelect={productsGo} />
      <SearchResults
        heading="Emplacements"
        icon={MapPin}
        results={locations}
        onSelect={locationsGo}
      />
    </>
  );
}
