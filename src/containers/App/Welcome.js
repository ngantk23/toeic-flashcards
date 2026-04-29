import React, { PureComponent } from 'react';
import { withRouter } from 'react-router-dom';
import Typography from '@material-ui/core/Typography';
import Button from '@material-ui/core/Button';
import Card from '@material-ui/core/Card';
import CardContent from '@material-ui/core/CardContent';

class Welcome extends PureComponent {
  goEnglish = () => {
    this.props.history.push('/en');
  };

  goJapanese = () => {
    this.props.history.push('/ja');
  };

  render() {
    return (
      <div className="welcome-screen">
        <Typography variant="display1" className="welcome-title" gutterBottom>
          Choose a study mode
        </Typography>
        <Typography variant="body1" className="welcome-subtitle" gutterBottom>
          Pick English (TOEIC vocabulary) or Japanese (JLPT N5).
        </Typography>
        <div className="welcome-cards">
          <Card className="welcome-card">
            <CardContent>
              <Typography variant="title" gutterBottom>
                English — TOEIC
              </Typography>
              <Typography variant="body2" paragraph>
                Flashcards by topic, topic quizzes, and a mixed 50-word test.
              </Typography>
              <Button variant="contained" color="primary" fullWidth onClick={this.goEnglish}>
                Study English
              </Button>
            </CardContent>
          </Card>
          <Card className="welcome-card">
            <CardContent>
              <Typography variant="title" gutterBottom>
                Japanese — JLPT N5
              </Typography>
              <Typography variant="body2" paragraph>
                Vocabulary from open JLPT decks, grouped by lesson tags, with quizzes like English mode.
              </Typography>
              <Button variant="contained" color="secondary" fullWidth onClick={this.goJapanese}>
                Study Japanese (N5)
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }
}

export default withRouter(Welcome);
