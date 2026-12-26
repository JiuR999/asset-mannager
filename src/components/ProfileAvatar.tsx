import { useAccounts } from '../store/accounts'
import { useAuth } from '../store/auth'
import { useTheme } from '../store/theme'
import Avatar from './Avatar'
import { Animal } from './Postcard'
import { PuppyMiniAvatar } from './PuppyMascot'

/** 首页和设置页显示登录账号的头像，切换账本不改变头像。 */
export default function ProfileAvatar() {
  const identity = useAuth((s) => s.identity)!
  const avatar = useAccounts((s) => s.accounts.find((a) => a.name === identity.name)?.avatar)
  const theme = useTheme((s) => s.theme)

  if (!avatar && theme === 'post') return <Animal index={0} className="h-[42px] w-12 -rotate-6" />
  if (!avatar && theme === 'puppy') return <PuppyMiniAvatar size={44} />
  return <Avatar name={identity.name} avatar={avatar} isOwner={identity.mode === 'owner'} />
}
