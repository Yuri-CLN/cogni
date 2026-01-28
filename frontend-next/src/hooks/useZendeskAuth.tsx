import { type FC, useCallback, useRef, useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { zendeskSessions } from '@/services/auth.service';

interface ZendeskAuthHook {
  handleZendeskAuth: () => Promise<void>;
  ZendeskForm: FC;
  zendeskDomain: string | null;
}

export const useZendeskAuth = (): ZendeskAuthHook => {
  const { toast } = useToast();
  const formRef = useRef<HTMLFormElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [zendeskDomain, setZendeskDomain] = useState<string | null>(null);

  const handleZendeskAuth = useCallback(async () => {
    try {
      const data = await zendeskSessions();
      if (data?.token && data?.zendesk_domain && formRef.current && inputRef.current) {
        setZendeskDomain(data.zendesk_domain);
        formRef.current.action = `https://${data.zendesk_domain}/access/jwt`;
        inputRef.current.value = data.token;
        formRef.current.submit();
      } else {
        console.warn('[Zendesk] Missing token/domain or form refs are not ready', {
          hasToken: !!data?.token,
          hasDomain: !!data?.zendesk_domain,
          hasFormRef: !!formRef.current,
          hasInputRef: !!inputRef.current,
        });

        toast({
          title: 'Support is unavailable',
          description: 'Unable to start Zendesk session. Please try again later.',
          variant: 'destructive',
        });
      }
    } catch (error) {
      console.error('Failed to authenticate with Zendesk:', error);
      toast({
        title: 'Support is unavailable',
        description: 'Unable to open Zendesk. Please try again later.',
        variant: 'destructive',
      });
    }
  }, []);

  const ZendeskForm: FC = () => {
    return (
      <form ref={formRef} method='post' className='hidden'>
        <input ref={inputRef} type='hidden' name='jwt' />
      </form>
    );
  };

  return {
    handleZendeskAuth,
    ZendeskForm,
    zendeskDomain,
  };
};
