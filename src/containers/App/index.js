import React, { PureComponent } from 'react';

import { MuiThemeProvider, createMuiTheme } from '@material-ui/core/styles';
import deepPurple from '@material-ui/core/colors/deepPurple';
// import deepOrange from '@material-ui/core/colors/deepOrange';

import AppBar from '@material-ui/core/AppBar';
import Toolbar from '@material-ui/core/Toolbar';
import Typography from '@material-ui/core/Typography';

import FlashcardTrainer from './FlashcardTrainer';

import Footer from '../../components/Footer';

const theme = createMuiTheme({
  palette: {
    primary: { main: deepPurple[700] },
    secondary: {
      main: '#ff5722',
      light: '#ff6333',
      dark: '#ff3d00',
    }
  },
});


class App extends PureComponent {
  render() {
    return (
      <MuiThemeProvider theme={theme}>
        <AppBar position="static" className="block-header">
        <div className="block-header-content">
          <Toolbar variant="dense">
            <Typography variant="title" color="inherit" className="block-header-content-title">TOEIC FLASHCARD TRAINER</Typography>
          </Toolbar>
          </div>
        </AppBar>
        <div className="block-body-content">
          <FlashcardTrainer />
        </div>
        <Footer />
      </MuiThemeProvider>
    );
  }
}

export default App;
