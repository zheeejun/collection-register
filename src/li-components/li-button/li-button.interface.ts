export interface LiButtonProps {
  variant?: 'primary' | 'quiet' | 'plain'
  textSize?: 'xs' | 'sm' | 'base' | 'lg'
  /** Indicates the second click will confirm a destructive action. */
  armed?: boolean
}
