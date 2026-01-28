import type { ComponentProps } from 'react';
import { Serializer } from 'survey-core';
import { ReactQuestionFactory } from 'survey-react-ui';
import { BadgeSelector } from './BadgeSelector';
import { ButtonRating } from './ButtonRating';
import { EmojiRating } from './EmojiRating';
import { ProgressSlider } from './ProgressSlider';
import { SwitchList } from './SwitchList';

export const initializeCustomElements = () => {
  // Register custom question types with SurveyJS
  Serializer.addClass('emojirating', [], undefined, 'question');
  Serializer.addClass('buttonrating', [], undefined, 'question');
  Serializer.addClass('badgeselector', [], undefined, 'question');
  Serializer.addClass('progressslider', [], undefined, 'question');
  Serializer.addClass('switchlist', [], undefined, 'question');

  // Add properties to question types
  Serializer.addProperty('emojirating', {
    name: 'emojiOptions',
    type: 'string[]',
    default: ['😞', '😐', '😊', '😍', '🤩'],
  });

  Serializer.addProperty('buttonrating', {
    name: 'buttonOptions',
    type: 'string[]',
  });

  Serializer.addProperty('buttonrating', {
    name: 'buttonVariant',
    type: 'string',
    default: 'default',
  });

  Serializer.addProperty('buttonrating', {
    name: 'buttonColor',
    type: 'string',
    default: 'primary',
  });

  Serializer.addProperty('badgeselector', {
    name: 'badgeOptions',
    type: 'string[]',
  });

  Serializer.addProperty('badgeselector', {
    name: 'badgeVariant',
    type: 'string',
    default: 'default',
  });

  Serializer.addProperty('badgeselector', {
    name: 'badgeColor',
    type: 'string',
    default: 'primary',
  });

  Serializer.addProperty('badgeselector', {
    name: 'allowMultiple',
    type: 'boolean',
    default: false,
  });

  Serializer.addProperty('progressslider', {
    name: 'minValue',
    type: 'number',
    default: 0,
  });

  Serializer.addProperty('progressslider', {
    name: 'maxValue',
    type: 'number',
    default: 100,
  });

  Serializer.addProperty('progressslider', {
    name: 'step',
    type: 'number',
    default: 1,
  });

  Serializer.addProperty('progressslider', {
    name: 'showLabels',
    type: 'boolean',
    default: true,
  });

  Serializer.addProperty('switchlist', {
    name: 'switchOptions',
    type: 'itemvalue[]',
  });

  Serializer.addProperty('switchlist', {
    name: 'switchColor',
    type: 'string',
    default: 'primary',
  });

  // Register React components

  ReactQuestionFactory.Instance.registerQuestion('emojirating', (props: unknown) => (
    <EmojiRating {...(props as ComponentProps<typeof EmojiRating>)} />
  ));

  ReactQuestionFactory.Instance.registerQuestion('buttonrating', (props: unknown) => (
    <ButtonRating {...(props as ComponentProps<typeof ButtonRating>)} />
  ));

  ReactQuestionFactory.Instance.registerQuestion('badgeselector', (props: unknown) => (
    <BadgeSelector {...(props as ComponentProps<typeof BadgeSelector>)} />
  ));

  ReactQuestionFactory.Instance.registerQuestion('progressslider', (props: unknown) => (
    <ProgressSlider {...(props as ComponentProps<typeof ProgressSlider>)} />
  ));

  ReactQuestionFactory.Instance.registerQuestion('switchlist', (props: unknown) => (
    <SwitchList {...(props as ComponentProps<typeof SwitchList>)} />
  ));

  console.log('Custom SurveyJS elements initialized successfully');
};
