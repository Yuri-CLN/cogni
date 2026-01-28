import { SurveyQuestionElementBase } from 'survey-react-ui';

interface BadgeSelectorQuestion {
  badgeOptions?: string[];
  badgeVariant?: string;
  badgeColor?: string;
  allowMultiple?: boolean;
  value?: string | string[] | null;
  name: string;
}

export class BadgeSelector extends SurveyQuestionElementBase {
  declare question: BadgeSelectorQuestion;

  renderElement() {
    const { question } = this;
    const badgeQuestion = question;
    const badgeOptions: string[] = badgeQuestion.badgeOptions || [];
    const badgeVariant = badgeQuestion.badgeVariant || 'default';
    const badgeColor = badgeQuestion.badgeColor || 'primary';
    const allowMultiple = badgeQuestion.allowMultiple || false;
    const currentValue = badgeQuestion.value;

    return (
      <div
        className={`sd-badgeselector sd-badgeselector--${badgeVariant} sd-badgeselector--${badgeColor}`}
      >
        {badgeOptions.map((option, index) => {
          const isSelected = allowMultiple
            ? Array.isArray(currentValue) && currentValue.includes(option)
            : currentValue === option;

          return (
            <button
              key={index}
              type='button'
              className={`sd-badgeselector-badge ${isSelected ? 'sd-badgeselector-badge--selected' : ''}`}
              onClick={() => {
                if (allowMultiple) {
                  const valueArray: string[] = Array.isArray(currentValue) ? currentValue : [];
                  const newValue = isSelected
                    ? valueArray.filter((v) => v !== option)
                    : [...valueArray, option];
                  badgeQuestion.value = newValue;
                } else {
                  badgeQuestion.value = isSelected ? null : option;
                }
              }}
            >
              {option}
            </button>
          );
        })}
      </div>
    );
  }
}
