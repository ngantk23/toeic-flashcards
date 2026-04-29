import React, { PureComponent } from 'react';
import { withRouter } from 'react-router-dom';

import AppBar from '@material-ui/core/AppBar';
import Toolbar from '@material-ui/core/Toolbar';
import Typography from '@material-ui/core/Typography';
import Button from '@material-ui/core/Button';

import FlashcardTrainer from './FlashcardTrainer';
import Footer from '../../components/Footer';

class StudyShell extends PureComponent {
  goHome = () => {
    this.props.history.push('/');
  };

  render() {
    const { title, dataset } = this.props;

    return (
      <div>
        <AppBar position="static" className="block-header">
          <div className="block-header-content">
            <Toolbar variant="dense" className="study-toolbar-inner">
              <Typography variant="title" color="inherit" className="block-header-content-title">
                {title}
              </Typography>
              <Button color="inherit" onClick={this.goHome}>
                Language select
              </Button>
            </Toolbar>
          </div>
        </AppBar>
        <div className="block-body-content">
          <FlashcardTrainer key={dataset} dataset={dataset} />
        </div>
        <Footer />
      </div>
    );
  }
}

export default withRouter(StudyShell);
