import { SurveyQuestionElementBase } from 'survey-react-ui';

interface EmojiRatingQuestion {
  emojiOptions?: string[];
  value?: number;
  name: string;
}

export class EmojiRating extends SurveyQuestionElementBase {
  declare question: EmojiRatingQuestion;

  renderElement() {
    const { question } = this;
    const emojiQuestion = question;
    const emojiOptions: string[] = emojiQuestion.emojiOptions || ['😞', '😐', '😊', '😍', '🤩'];
    const currentValue = emojiQuestion.value;

    return (
      <div className='sd-emojirating'>
        {emojiOptions.map((emoji, index) => (
          <label key={index} className='sd-emojirating-item'>
            <input
              type='radio'
              name={emojiQuestion.name}
              value={index + 1}
              checked={currentValue === index + 1}
              onChange={() => {
                emojiQuestion.value = index + 1;
              }}
            />
            <span className='sd-emojirating-emoji'>{emoji}</span>
          </label>
        ))}
      </div>
    );
  }
}
