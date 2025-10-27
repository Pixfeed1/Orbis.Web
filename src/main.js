import { createApp } from 'vue'
import App from './App.vue'
import { createRouter, createWebHistory } from 'vue-router'
import ActivitiePage from './views/ActivitiePage.vue'
import LogoutPage from './views/LogoutPage.vue'
import SettingsPage from './views/SettingsPage.vue'
import PrivacyPage from './views/PrivacyPage.vue'
import ActivitieDetailsPage from './views/ActivitieDetailsPage.vue'
import JoinedActivitiePage from './views/JoinedActivitiePage.vue'
import LikedActivitiePage from './views/LikedActivitiePage.vue'
import LikedCleanPage from './views/LikedCleanPage.vue'
import LikedCharitiesPage from './views/LikedCharitiesPage.vue'
import NewActivitiePage from './views/NewActivitiePage.vue'
import CleanDetailsPage from './views/CleanDetailsPage.vue'
import ProfilePage from './views/ProfilePage.vue'
import ActivitiesPublishedPage from './views/ActivitiesPublishedPage.vue'
import CleanPublishedPage from './views/CleanPublishedPage.vue'
import CharitiesPublishedPage from './views/CharitiesPublishedPage.vue'
import UpdateActivitiePage from './views/UpdateActivitiePage.vue'
import UpdateCleanPage from './views/UpdateCleanPage.vue'
import UpdateCharitiePage from './views/UpdateCharitiePage.vue'
import AboutPage from './views/AboutPage.vue'
import SignInPage from './views/SignInPage.vue'
import ApplyPage from '@/views/ApplyPage.vue';
import CategoriesPage from '@/views/CategoriesPage.vue';
import ContactPage from '@/views/ContactPage.vue';
import DonationDetailsPage from '@/views/DonationDetailsPage.vue';
import NewDonationPage from '@/views/NewDonationPage.vue';
import SOSPage from '@/views/SOSPage.vue';
import TalkPage from '@/views/TalkPage.vue';
import ActionsPage from '@/views/ActionsPage.vue';
import CharitiesPage from '@/views/CharitiesPage.vue';
import CleanPage from '@/views/CleanPage.vue';
import GonePage from '@/views/GonePage.vue';
import BlockedPage from '@/views/BlockedPage.vue';
import NewCleanPage from '@/views/NewCleanPage.vue';
import Vue3Lottie from 'vue3-lottie';
import MessagesPage from './views/MessagesPage.vue'
import GroupMessagePage from './views/GroupMessagePage.vue'
import AnalysisPage from './views/AnalysisPage.vue'
import axios from 'axios';
import store from './store'; 
import AdminPage from './views/AdminPage.vue'
import UsersPage from './views/UsersPage.vue'
import UserProfilePage from './views/UserProfilePage.vue'
import AddAdminPage from './views/AddAdminPage.vue'
import RecoverDonationPage from './views/RecoverDonationPage.vue'
import CheckCleanedPage from './views/CheckCleanedPage.vue'
import GavePage from './views/GavePage.vue'
import CleanedPage from './views/CleanedPage.vue'
import NewGonePage from './views/NewGonePage.vue'
import TalkDetailsPage from '@/views/TalkDetailsPage.vue';
import HelpDetailsPage from '@/views/HelpDetailsPage.vue';
import SubscriptionPopupPage from '@/views/SubscriptionPopupPage.vue';
import SOSRoomPage from '@/views/SOSRoomPage.vue';
import GoneRoomPage from '@/views/GoneRoomPage.vue';
import SOSSettingsPage from '@/views/SOSSettingsPage.vue';
import DisappearedPage from '@/views/DisappearedPage.vue';
import MySOSPage from '@/views/MySOSPage.vue';
import MyGonePage from '@/views/MyGonePage.vue';
import SOSAdminPage from '@/views/SOSAdminPage.vue';
import GoneAdminPage from '@/views/GoneAdminPage.vue';
import ChatPage from '@/views/ChatPage.vue';
import SubscriptionConfirmationPage from '@/views/SubscriptionConfirmationPage.vue';
import DonateConfirmationPage from '@/views/DonateConfirmationPage.vue';
import MyTalkPage from '@/views/MyTalkPage.vue';
import HelpPage from '@/views/HelpPage.vue';
import ManagePage from '@/views/ManagePage.vue';
import AdminVerificationPageVue from '@/views/AdminVerificationPage.vue';
import UserVerificationPage from '@/views/UserVerificationPage.vue';
import SOSLocationPage from '@/views/SOSLocationPage.vue';
import AppleCallbackPage from './views/AppleCallbackPage.vue'
import './style.css'
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';

const app = createApp(App);

app.component('lottie', Vue3Lottie);

app.config.globalProperties.$axios = axios;

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/admin', component: AdminPage, meta: { requiresAuth: true, isAdmin: true } },
    { path: '/admin/users', component: UsersPage, meta: { requiresAuth: true, isAdmin: true } },
    { path: '/admin/addadmin', component: AddAdminPage, meta: { requiresAuth: true, isAdmin: true } },
    { path: '/admin/recoverdonation', component: RecoverDonationPage, meta: { requiresAuth: true, isAdmin: true } },
    { path: '/userprofile/:id', component: UserProfilePage },
    { path: '/activities', component: ActivitiePage }, 
    { path: '/logout', component: LogoutPage }, 
    { path: '/settings', component: SettingsPage }, 
    { path: '/privacy', component: PrivacyPage }, 
    { path: '/activitiesdetails/:id', name: 'activitiesdetails', component: ActivitieDetailsPage, meta: { requiresAuth: true } },
    { path: '/activitiesjoined', component: JoinedActivitiePage, meta: { requiresAuth: true } }, 
    { path: '/activitiesliked', component: LikedActivitiePage, meta: { requiresAuth: true } }, 
    { path: '/cleanliked', component: LikedCleanPage, meta: { requiresAuth: true } },  
    { path: '/charitiesliked', component: LikedCharitiesPage, meta: { requiresAuth: true } }, 
    { path: '/newactivitie', component: NewActivitiePage, meta: { requiresAuth: true } },
    { path: '/cleandetails/:id', name: 'cleandetails', component: CleanDetailsPage, meta: { requiresAuth: true } },
    { path: '/profile', component: ProfilePage, meta: { requiresAuth: true } }, 
    { path: '/activitiespublished', component: ActivitiesPublishedPage, meta: { requiresAuth: true } }, 
    { path: '/cleanpublished', component: CleanPublishedPage, meta: { requiresAuth: true } }, 
    { path: '/charitiespublished', component: CharitiesPublishedPage, meta: { requiresAuth: true } }, 
    { path: '/updateactivitie/:id', name: 'updateactivitie', component: UpdateActivitiePage, meta: { requiresAuth: true } }, 
    { path: '/updateclean/:id', name: 'updateclean', component: UpdateCleanPage, meta: { requiresAuth: true } }, 
    { path: '/updatecharitie/:id', name: 'updatecharitie', component: UpdateCharitiePage, meta: { requiresAuth: true } }, 
    { path: '/about', component: AboutPage }, 
    { path: '/signin', component: SignInPage }, 
    { path: '/actions', component: ActionsPage }, 
    { path: '/apply', component: ApplyPage, meta: { requiresAuth: true } }, 
    { path: '/blocked', component: BlockedPage, meta: { requiresAuth: true } }, 
    { path: '/gave', component: GavePage, meta: { requiresAuth: true } }, 
    { path: '/categories', component: CategoriesPage }, 
    { path: '/contact', component: ContactPage }, 
    { path: '/donationdetails/:id', name: 'donationdetails', component: DonationDetailsPage, meta: { requiresAuth: true } }, 
    { path: '/newdonation', component: NewDonationPage, meta: { requiresAuth: true } }, 
    { path: '/newclean', component: NewCleanPage, meta: { requiresAuth: true } },  
    { path: '/sos', component: SOSPage, meta: { requiresAuth: true } }, 
    { path: '/talk', component: TalkPage, meta: { requiresAuth: true } }, 
    { path: '/charities', component: CharitiesPage }, 
    { path: '/gone', component: GonePage, meta: { requiresAuth: true } }, 
    { path: '/cleaned', component: CleanedPage, meta: { requiresAuth: true } }, 
    { path: '/clean', component: CleanPage }, 
    { path: '/messages', component: MessagesPage }, 
    { path: '/groupmessage/:id', name: 'groupmessage', component: GroupMessagePage }, 
    { path: '/analysis', component: AnalysisPage }, 
    { path: '/newgone', component: NewGonePage }, 
    { path: '/admin/checkcleaned', name: 'checkcleaned', component: CheckCleanedPage, meta: { requiresAuth: true } }, 
    { path: '/talkdetails', component: TalkDetailsPage }, 
    { path: '/helpdetails', component: HelpDetailsPage }, 
    { path: '/subscriptionpopup', component: SubscriptionPopupPage }, 
    { path: '/sosroom/:sosId/:userId', name: 'sosroom', component: SOSRoomPage },
    { 
      path: '/goneroom/:goneId/:imageId/:name/:informations', 
      name: 'goneroom', 
      component: GoneRoomPage 
    },
    { path: '/sossettings', component: SOSSettingsPage }, 
    { path: '/disappeared', component: DisappearedPage }, 
    { path: '/mysos', component: MySOSPage }, 
    { path: '/mygone', component: MyGonePage }, 
    { path: '/admin/sosadmin', component: SOSAdminPage, meta: { requiresAuth: true, isAdmin: true } },
    { path: '/admin/goneadmin', component: GoneAdminPage, meta: { requiresAuth: true, isAdmin: true } },
     { path: '/admin/adminverification', component: AdminVerificationPageVue, meta: { requiresAuth: true, isAdmin: true } },
    { path: '/mytalk', component: MyTalkPage, meta: { requiresAuth: true } }, 
    { path: '/admin/help', name: 'help', component: HelpPage, meta: { requiresAuth: true } }, 
    { path: '/manage/:id', name: 'manage', component: ManagePage }, 
    { path: '/userverification', component: UserVerificationPage }, 
    { path: '/applecallback', component: AppleCallbackPage }, 
    { path: '/', component: CategoriesPage }, 
    { 
      path: '/chat/:id/:userId', 
      name: 'chat', 
      component: ChatPage, 
      props: route => ({ id: route.params.id, userId: route.params.userId })
    },
    {
      path: '/subscriptionconfirmation',
      component: SubscriptionConfirmationPage,
    },    
    {
      path: '/donateconfirmation',
      component: DonateConfirmationPage,
    },    
    {
      path: '/soslocation',
      name: 'soslocation',
      component: SOSLocationPage,
    }
  ],
})

router.beforeEach((to, from, next) => {
  const user = store.getters.getUser;
  
  if (to.meta.requiresAuth && !user) {
    next('/logout');
  } else {
    if (to.meta.isAdmin) {
      if (user && !user.admin) {
        next('/logout'); 
      } else {
        next(); 
      }
    } else {
      next();
    }
  }
});

app.use(store);
app.use(router);

store.dispatch('initializeToken');

const user = JSON.parse(localStorage.getItem('user'));
if (user) {
  store.commit('setUser', user);
}

app.mount('#app');
