import type React from 'react';
import { useState } from 'react';
import { LogOut } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useUiLanguage } from '../../contexts/UiLanguageContext';
import { ConfirmDialog } from '../common/ConfirmDialog';

type LogoutButtonProps = {
  className?: string;
  iconClassName?: string;
  labelClassName?: string;
  showLabel?: boolean;
  onNavigate?: () => void;
};

export const LogoutButton: React.FC<LogoutButtonProps> = ({ className, iconClassName, labelClassName, showLabel = false, onNavigate }) => {
  const { logout } = useAuth();
  const location = useLocation();
  const { t } = useUiLanguage();
  const [confirming, setConfirming] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className={className}
        aria-label={showLabel ? undefined : t('layout.logout')}
        title={showLabel ? undefined : t('layout.logout')}
      >
        <LogOut className={iconClassName} />
        {showLabel ? <span className={labelClassName}>{t('layout.logout')}</span> : null}
      </button>
      <ConfirmDialog
        isOpen={confirming}
        title={t('layout.logoutTitle')}
        message={t(/^\/settings\/?$/.test(location.pathname) ? 'layout.logoutSettingsMessage' : 'layout.logoutMessage')}
        confirmText={t('layout.logoutConfirm')}
        cancelText={t('common.cancel')}
        isDanger
        onConfirm={() => {
          setConfirming(false);
          onNavigate?.();
          void logout();
        }}
        onCancel={() => setConfirming(false)}
      />
    </>
  );
};
