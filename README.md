# ShiftRescue

## Teamwork distribution 

### Benny - Event Management & Dashboard 

#### Organiser Home Page 
- Display a listing of events created by the current organiser.
- Implement event creation, editing and deletion.
- Create and manage volunteer shifts for each event.
- Display event dates, locations, descriptions and volunteer capacity.
- Validate required form fields and shift timings.
- Display success and error messages.

#### Organiser Dashboard Page 
- Display the total number of created events.
- Display assigned volunteers and vacant shifts.
- Calculate volunteer capacity and manpower shortages.
- Display upcoming events and pending application counts.
- Ensure statistics update when shared application data changes.

#### Additional responsibilities
-Prepare event and shift mock data, establish data relationships and document planned event-related API endpoints.

### Jia Jie - Volunteer Recruitment & Urgent Replacement 

#### Volunteer Home Page 
- Display available volunteering events and shifts.
- Implement event search and filtering.
- Display relevant event and shift details.
- Allow volunteers to submit applications.
- Prevent duplicate applications and applications for full or expired -shifts.
- Implement the urgency-based replacement board.
- Calculate urgency levels based on remaining time before a vacant replacement shift starts.
- Sort replacement shifts according to urgency.
- Display application confirmation messages.

#### Organiser Volunteer Requests Page
- Display volunteer applications for the organiser's events.
- Filter applications according to their status.
- Allow organisers to approve or reject applications.
- Update volunteer assignments after approval.
- Prevent approvals that exceed shift capacity.
- Allow organisers to verify completed shifts for reward eligibility.

#### Additional responsibilities
-Implement the navigation bar, mock user-role switching and role-specific page visibility.

### Ahmad - Shift Management, Rewards & Profile 

#### Volunteer My Shifts Page 
- Display shifts that the volunteer has applied for.
- Display pending, approved, rejected, withdrawn and completed statuses.
- Allow volunteers to withdraw from approved shifts before they begin.
- Implement withdrawal confirmation and reason validation.
- Release withdrawn shifts so other volunteers can apply.

#### Volunteer Points & Rewards Page 
- Display the volunteer's available points balance.
- Award points after verified shift completion.
- Calculate bonus points for eligible urgent replacement shifts.
- Display available rewards and redemption requirements.
- Implement reward redemption and points deduction.
- Prevent duplicate point awards and redemption with insufficient points.
- Display points and redemption history.

#### Shared Profile Page 
-Display user information based on the selected role.
-Allow users to edit personal information.
-Display organisation information for organisers.
-Display volunteering skills for volunteers.
-Validate profile form inputs.


#### Additional responsibilities
-Prepare user and reward mock data and document planned profile and reward-related API endpoints.


## Reference 
1.https://www.channelnewsasia.com/cna-insider/ground-up/volunteer-no-shows-charities-screen-right-fit-4647626  (Support the need for shift withdrawal, manpower tracking and an urgency-based replacement board)

2.https://isomer-user-content.by.gov.sg/24/e02851d5-882a-4ecc-a514-d0b1c1095a3e/press-release---social-service-sector-survey-on-volunteer-management-2023.pdf (Supports the development of a centralised platform for managing events, volunteer applications, shifts and manpower statistics.)

3.https://nvpc.org.sg/research/national-giving-study-2025/  (Supports flexible shift selection, accessible volunteering opportunities and the ability to withdraw from commitments.)

4.https://doi.org/10.1177/2158244020920588
(Provides academic justification for newly introduced Points & Rewards page, alongside flexible volunteer scheduling.) 


## Setup / run instructions 

In the project directory, you can run:

### `npm start`

Runs the app in the development mode.\
Open [http://localhost:3000](http://localhost:3000) to view it in your browser.

The page will reload when you make changes.\
You may also see any lint errors in the console.

### `npm test`

Launches the test runner in the interactive watch mode.\
See the section about [running tests](https://facebook.github.io/create-react-app/docs/running-tests) for more information.

### `npm run build`

Builds the app for production to the `build` folder.\
It correctly bundles React in production mode and optimizes the build for the best performance.

The build is minified and the filenames include the hashes.\
Your app is ready to be deployed!

See the section about [deployment](https://facebook.github.io/create-react-app/docs/deployment) for more information.

### `npm run eject`

**Note: this is a one-way operation. Once you `eject`, you can't go back!**

If you aren't satisfied with the build tool and configuration choices, you can `eject` at any time. This command will remove the single build dependency from your project.

Instead, it will copy all the configuration files and the transitive dependencies (webpack, Babel, ESLint, etc) right into your project so you have full control over them. All of the commands except `eject` will still work, but they will point to the copied scripts so you can tweak them. At this point you're on your own.

You don't have to ever use `eject`. The curated feature set is suitable for small and middle deployments, and you shouldn't feel obligated to use this feature. However we understand that this tool wouldn't be useful if you couldn't customize it when you are ready for it.

## Learn More

You can learn more in the [Create React App documentation](https://facebook.github.io/create-react-app/docs/getting-started).

To learn React, check out the [React documentation](https://reactjs.org/).

### Code Splitting

This section has moved here: [https://facebook.github.io/create-react-app/docs/code-splitting](https://facebook.github.io/create-react-app/docs/code-splitting)

### Analyzing the Bundle Size

This section has moved here: [https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size](https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size)

### Making a Progressive Web App

This section has moved here: [https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app](https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app)

### Advanced Configuration

This section has moved here: [https://facebook.github.io/create-react-app/docs/advanced-configuration](https://facebook.github.io/create-react-app/docs/advanced-configuration)

### Deployment

This section has moved here: [https://facebook.github.io/create-react-app/docs/deployment](https://facebook.github.io/create-react-app/docs/deployment)

### `npm run build` fails to minify

This section has moved here: [https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify](https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify)
