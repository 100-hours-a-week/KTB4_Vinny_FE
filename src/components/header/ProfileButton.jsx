import { useNavigate } from 'react-router-dom';
import DropdownMenu from '@/components/dropdown/DropdownMenu';
import { getFullImageUrl } from '@/utils/image';
import styles from '@/components/header/ProfileButton.module.scss';

export default function ProfileButton({ user }) {
  const navigate = useNavigate();
  const profileInitial = user?.nickname?.trim().charAt(0) || '';
  const profileImageUrl = getFullImageUrl(user?.profileImage);

  return (
    <DropdownMenu
      ariaLabel="사용자 메뉴 열기"
      className={styles.profileMenu}
      items={[
        { label: '워치리스트', onSelect: () => navigate('/watchlists'), value: 'watchlists' },
        { label: '설정', onSelect: () => navigate('/settings'), value: 'settings' },
      ]}
      menuClassName={styles.menu}
      trigger={<span
        className={styles.avatar}
        style={profileImageUrl ? { backgroundImage: `url("${profileImageUrl}")` } : undefined}
      >
        {!profileImageUrl && profileInitial}
      </span>}
      triggerClassName={styles.profileButton}
    />
  );
}
