'use client';

import { IconFileSearch } from '@tabler/icons-react';
import clsx from 'clsx';
import { motion } from 'framer-motion';
import { cloneElement, type CSSProperties, isValidElement, type ReactNode } from 'react';
import {
  Flex,
  type HeadingProps,
  type HeadingSize,
  IconBox,
  type IconBoxColor,
  Section,
  Text,
  type TextProps,
  type TextSize,
} from '@/components/ui';

type EmptyContentState = 'default' | 'error' | 'warning' | 'info' | 'success';
type EmptyContentVariant = 'default' | 'outlined' | 'surface' | 'ghost';

type EmptyContentProps = {
  title?: string;
  description?: string | ReactNode;
  tagline?: string | ReactNode;
  icon?: ReactNode;
  children?: ReactNode;
  className?: string;
  state?: EmptyContentState;
  variant?: EmptyContentVariant;
  size?: 'small' | 'medium' | 'large';
  disableAnimation?: boolean;
  withIconBox?: boolean;
  iconBoxClassName?: string;
  iconAnimationMode?: 'box' | 'icon';
  style?: CSSProperties;
  titleProps?: Partial<HeadingProps>;
  descriptionProps?: Partial<TextProps>;
  taglineProps?: Partial<TextProps>;
  actions?: ReactNode;
};

const iconSizeClass = {
  large: 'empty-content__icon--large',
  medium: 'empty-content__icon--medium',
  small: 'empty-content__icon--small',
};

const iconBoxSizeClass = {
  large: 'empty-content__icon-box--large',
  medium: 'empty-content__icon-box--medium',
  small: 'empty-content__icon-box--small',
};

/**
 * Size mapping for EmptyContent component.
 * Defines the relationship between EmptyContent size and the sizes of its child elements:
 * - small: header = small, tagline = xsmall (1 step below header), description = 2xsmall (2 steps below header)
 * - medium: header = medium, tagline = small (1 step below header), description = xsmall (2 steps below header)
 * - large: header = large, tagline = medium (1 step below header), description = small (2 steps below header)
 */
const sizeMapping = {
  small: {
    header: 'small' as HeadingSize,
    tagline: 'xsmall' as TextSize, // 1 step below header
    description: '2xsmall' as TextSize, // 2 steps below header
  },
  medium: {
    header: 'medium' as HeadingSize,
    tagline: 'small' as TextSize, // 1 step below header
    description: '2xsmall' as TextSize, // 2 steps below header
  },
  large: {
    header: 'large' as HeadingSize,
    tagline: 'medium' as TextSize, // 1 step below header
    description: 'small' as TextSize, // 2 steps below header
  },
} as const;

const stateAnimations = {
  default: {
    initial: {
      opacity: 0,
      y: 20,
      scale: 0.95,
    },
    animate: {
      opacity: 1,
      y: 0,
      scale: 1,
    },
    transition: {
      duration: 0.5,
      ease: [0.16, 1, 0.3, 1],
      delay: 0.1,
    },
  },
  error: {
    initial: {
      opacity: 0,
      scale: 0.8,
      rotate: -10,
    },
    animate: {
      opacity: 1,
      scale: 1,
      rotate: 0,
    },
    transition: {
      duration: 0.4,
      ease: [0.34, 1.56, 0.64, 1],
      delay: 0.1,
    },
  },
  warning: {
    initial: {
      opacity: 0,
      scale: 0.8,
      y: 20,
    },
    animate: {
      opacity: 1,
      scale: 1,
      y: 0,
    },
    transition: {
      duration: 0.5,
      ease: [0.34, 1.56, 0.64, 1],
      delay: 0.1,
    },
  },
  info: {
    initial: {
      opacity: 0,
      scale: 0.8,
      rotate: 10,
    },
    animate: {
      opacity: 1,
      scale: 1,
      rotate: 0,
    },
    transition: {
      duration: 0.4,
      ease: [0.34, 1.56, 0.64, 1],
      delay: 0.1,
    },
  },
  success: {
    initial: {
      opacity: 0,
      scale: 0.9,
      y: 10,
    },
    animate: {
      opacity: 1,
      scale: 1,
      y: 0,
    },
    transition: {
      duration: 0.4,
      ease: [0.16, 1, 0.3, 1],
      delay: 0.05,
    },
  },
} as const;

const EmptyContent = ({
  title,
  size = 'large',
  state = 'default',
  variant = 'default',
  description,
  tagline,
  icon,
  children,
  className,
  disableAnimation = false,
  withIconBox = false,
  iconBoxClassName,
  iconAnimationMode = 'icon',
  style,
  titleProps,
  descriptionProps,
  taglineProps,
  actions,
  ...props
}: EmptyContentProps) => {
  const getHeadingSize = () => {
    return sizeMapping[size].header;
  };

  const getTextSize = () => {
    return sizeMapping[size].description;
  };

  const getTaglineSize = () => {
    return sizeMapping[size].tagline;
  };

  const getIconBoxColor = (): IconBoxColor => {
    const colors: Record<EmptyContentState, IconBoxColor> = {
      default: 'default',
      error: 'error',
      warning: 'warning',
      info: 'info',
      success: 'success',
    };
    return colors[state];
  };

  const renderIcon = () => {
    if (!icon) return null;

    const animation = stateAnimations[state] ?? stateAnimations.default;
    const iconElement = isValidElement(icon) ? cloneElement(icon) : icon;
    const iconClass = clsx('empty-content__icon', iconSizeClass[size]);
    const iconBoxClass = clsx('empty-content__icon-box', iconBoxSizeClass[size], iconBoxClassName);
    const stateClass = `empty-content_state--${state}`;

    const iconContent = <div className={iconClass}>{iconElement || <IconFileSearch />}</div>;

    if (disableAnimation) {
      return withIconBox ? (
        <IconBox className={clsx(iconBoxClass, stateClass)} size={size} color={getIconBoxColor()}>
          {iconContent}
        </IconBox>
      ) : (
        <div className={clsx(iconClass, stateClass)}>{iconContent}</div>
      );
    }

    const Wrapper = motion.div;

    if (withIconBox && iconAnimationMode === 'icon') {
      return (
        <IconBox className={clsx(iconBoxClass, stateClass)} size={size} color={getIconBoxColor()}>
          <Wrapper
            initial={animation.initial}
            animate={animation.animate}
            transition={animation.transition}
            className={iconClass}
          >
            {iconElement || <IconFileSearch />}
          </Wrapper>
        </IconBox>
      );
    }

    if (withIconBox) {
      return (
        <Wrapper
          initial={animation.initial}
          animate={animation.animate}
          transition={animation.transition}
          className={clsx(iconBoxClass, stateClass)}
        >
          <IconBox size={size} color={getIconBoxColor()}>
            {iconContent}
          </IconBox>
        </Wrapper>
      );
    }

    return (
      <Wrapper
        initial={animation.initial}
        animate={animation.animate}
        transition={animation.transition}
        className={clsx(iconClass, stateClass)}
      >
        {iconContent}
      </Wrapper>
    );
  };

  return (
    <Section
      component='flex'
      size={size}
      className={clsx('empty-content', `empty-content_variant--${variant}`, className)}
      style={style}
      {...props}
    >
      <Flex
        direction='column'
        align='center'
        justify='center'
        gap='4'
        className='empty-content__inner'
      >
        {renderIcon()}
        <Flex direction='column' gap='2'>
          {tagline && (
            <Text
              size={getTaglineSize()}
              className={clsx('empty-content__tagline', `empty-content__tagline_size--${size}`)}
              {...taglineProps}
            >
              {tagline}
            </Text>
          )}
          {title && (
            <Text
              highContrast
              size={getHeadingSize()}
              className={clsx('empty-content__title', `empty-content__title_size--${size}`)}
              {...titleProps}
            >
              {title}
            </Text>
          )}
          {description && (
            <Text
              size={getTextSize()}
              className={clsx(
                'max-w-3xl empty-content__description',
                `empty-content__description_size--${size}`,
              )}
              {...descriptionProps}
            >
              {description}
            </Text>
          )}
          {actions && (
            <Flex mt='2' align='center' justify='center' direction='row' gap='2'>
              {actions}
            </Flex>
          )}
        </Flex>
        {children}
      </Flex>
    </Section>
  );
};

export { EmptyContent };
