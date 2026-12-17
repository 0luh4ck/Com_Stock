import { useNavigate } from 'react-router-dom';

export function useGoTo(onClose: (open: boolean) => void) {
  const navigate = useNavigate();
  return (path: string) => () => {
    onClose(false);
    void navigate(path);
  };
}
