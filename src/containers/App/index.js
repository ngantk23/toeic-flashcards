import React, { Component } from 'react';
import { Switch, Route, Redirect } from 'react-router-dom';
import { MuiThemeProvider, createMuiTheme } from '@material-ui/core/styles';
import deepPurple from '@material-ui/core/colors/deepPurple';

import Welcome from './Welcome';
import StudyShell from './StudyShell';

const theme = createMuiTheme({
  palette: {
    primary: { main: deepPurple[700] },
    secondary: {
      main: '#ff5722',
      light: '#ff6333',
      dark: '#ff3d00',
    },
  },
});

class App extends Component {
  render() {
    return (
      <MuiThemeProvider theme={theme}>
        <Switch>
          <Route exact path="/" component={Welcome} />
          <Route
            path="/en"
            render={() => (
              <StudyShell title="TOEIC flashcard trainer" dataset="toeic" />
            )}
          />
          <Route
            path="/ja"
            render={() => (
              <StudyShell title="JLPT N5 vocabulary trainer" dataset="n5" />
            )}
          />
          <Route render={() => <Redirect to="/" />} />
        </Switch>
      </MuiThemeProvider>
    );
  }
}

export default App;
