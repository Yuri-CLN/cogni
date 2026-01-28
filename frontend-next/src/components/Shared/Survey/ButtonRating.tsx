import { SurveyQuestionElementBase } from 'survey-react-ui';

interface ButtonRatingQuestion {
  buttonOptions?: string[];
  buttonVariant?: string;
  buttonColor?: string;
  value?: number;
}

export class ButtonRating extends SurveyQuestionElementBase {
  declare question: ButtonRatingQuestion;

  renderElement() {
    const { question } = this;
    const buttonQuestion = question;
    const buttonOptions: string[] = buttonQuestion.buttonOptions || [];
    const buttonVariant = buttonQuestion.buttonVariant || 'default';
    const buttonColor = buttonQuestion.buttonColor || 'primary';
    const currentValue = buttonQuestion.value;

    return (
      <div
        className={`sd-buttonrating sd-buttonrating--${buttonVariant} sd-buttonrating--${buttonColor}`}
      >
        {buttonOptions.map((option, index) => (
          <button
            key={index}
            type='button'
            className={`sd-buttonrating-button ${currentValue === index + 1 ? 'sd-buttonrating-button--selected' : ''}`}
            onClick={() => {
              buttonQuestion.value = index + 1;
            }}
          >
            {option}
          </button>
        ))}
      </div>
    );
  }
}
