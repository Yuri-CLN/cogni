import { SurveyQuestionElementBase } from 'survey-react-ui';

interface ProgressSliderQuestion {
  minValue?: number;
  maxValue?: number;
  step?: number;
  showLabels?: boolean;
  value?: number;
}

export class ProgressSlider extends SurveyQuestionElementBase {
  declare question: ProgressSliderQuestion;

  renderElement() {
    const { question } = this;
    const sliderQuestion = question;
    const minValue = sliderQuestion.minValue || 0;
    const maxValue = sliderQuestion.maxValue || 100;
    const step = sliderQuestion.step || 1;
    const showLabels = sliderQuestion.showLabels !== false;
    const value: number = sliderQuestion.value ?? minValue;

    const percentage = ((value - minValue) / (maxValue - minValue)) * 100;

    return (
      <div className='sd-progressslider'>
        {showLabels && (
          <div className='sd-progressslider-labels'>
            <span className='sd-progressslider-label sd-progressslider-label--min'>{minValue}</span>
            <span className='sd-progressslider-label sd-progressslider-label--current'>
              {value}
            </span>
            <span className='sd-progressslider-label sd-progressslider-label--max'>{maxValue}</span>
          </div>
        )}
        <div className='sd-progressslider-track'>
          <div className='sd-progressslider-progress' style={{ width: `${percentage}%` }}></div>
          <input
            type='range'
            min={minValue}
            max={maxValue}
            step={step}
            value={value}
            onChange={(e) => {
              sliderQuestion.value = Number(e.target.value);
            }}
            className='sd-progressslider-input'
          />
        </div>
      </div>
    );
  }
}
