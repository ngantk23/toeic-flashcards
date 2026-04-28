import React, { Component } from 'react';

import Divider from '@material-ui/core/Divider';
import Typography from '@material-ui/core/Typography';

class Footer extends Component {
  render() {
    return (
      <div className="block-footer">
        <Divider className="block-footer-devider" />
        <div className="block-footer-content">
          <Typography variant="caption" gutterBottom>
            TOEIC Flashcard Trainer for Lia lười biếng
          </Typography>
        </div>
      </div>
    );
  }
}

export default Footer;
