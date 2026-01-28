import { SurveyQuestionElementBase } from 'survey-react-ui';

interface SwitchOption {
  label: string;
  value: string;
}

interface SwitchListQuestion {
  switchOptions?: SwitchOption[];
  switchColor?: string;
  value?: string[];
}

export class SwitchList extends SurveyQuestionElementBase {
  declare question: SwitchListQuestion;

  renderElement() {
    const { question } = this;
    const switchQuestion = question;
    const switchOptions: SwitchOption[] = switchQuestion.switchOptions || [];
    const switchColor = switchQuestion.switchColor || 'primary';
    const values: string[] = Array.isArray(switchQuestion.value) ? switchQuestion.value : [];

    return (
      <div className={`sd-switchlist sd-switchlist--${switchColor}`}>
        {switchOptions.map((option, index) => {
          const isChecked = values.includes(option.value);

          return (
            <label key={index} className='sd-switchlist-item'>
              <input
                type='checkbox'
                checked={isChecked}
                onChange={(e) => {
                  const newValues: string[] = e.target.checked
                    ? [...values, option.value]
                    : values.filter((v) => v !== option.value);
                  switchQuestion.value = newValues;
                }}
                className='sd-switchlist-input'
              />
              <span className='sd-switchlist-switch'></span>
              <span className='sd-switchlist-label'>{option.label}</span>
            </label>
          );
        })}
      </div>
    );
  }
}
