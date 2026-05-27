# AABHA BHU — Complete Beginner Deployment Guide

> **Who this is for:** Someone who has never deployed a website before.
> Every single step is explained. Nothing is skipped.
> Estimated total time: 2–3 hours (mostly waiting for things to install/load)

---

## What We Will Do (Overview)

Think of deploying a website like opening a restaurant:
- **Supabase** = Your kitchen & storage (database where all data lives)
- **GitHub** = Your recipe book (stores all your website code safely)
- **Vercel** = Your restaurant building (makes your website available on the internet)
- **Domain** = Your restaurant's address (e.g. www.aabhabhu.com)

We will set them up in this order:
1. Install software on your computer
2. Create accounts on GitHub, Supabase, and Vercel
3. Set up your database on Supabase
4. Upload your code to GitHub
5. Deploy (publish) your website on Vercel
6. Connect a custom domain (optional)
7. Learn how to update your website in future

---

# PART 1 — INSTALL SOFTWARE ON YOUR COMPUTER

> You only do this once. These are tools that let your computer understand and run the website code.

---

## Step 1.1 — Install Node.js

**What is Node.js?**
Node.js lets your computer run the website's code. Without it, nothing works.

**How to install:**

1. Open your web browser (Chrome, Firefox, or Edge)

2. Go to this website: **https://nodejs.org**

3. You will see two big green buttons. Click the one that says **"LTS"** (it says something like "20.x.x LTS — Recommended For Most Users")
   - LTS means "Long Term Support" — it is the stable, safe version

4. A file will download. It will be named something like `node-v20.18.2-x64.msi`

5. Once downloaded, **double-click** that file to open it

6. A setup window will appear. Follow these steps inside it:
   - Click **"Next"**
   - Click **"I accept the terms..."** then click **"Next"**
   - Click **"Next"** (keep the default install location)
   - Click **"Next"** (keep all default features checked)
   - Click **"Next"** on the "Tools for Native Modules" screen
   - Click **"Install"**
   - If Windows asks "Do you want to allow this app to make changes?" — click **"Yes"**
   - Wait for the green progress bar to finish (takes 1–3 minutes)
   - Click **"Finish"**

7. **Verify Node.js is installed correctly:**
   - Press the Windows key on your keyboard
   - Type `cmd` and press Enter (this opens the Command Prompt — a black window)
   - In the black window, type exactly: `node --version` and press Enter
   - You should see something like: `v20.18.2`
   - Then type: `npm --version` and press Enter
   - You should see something like: `10.8.2`
   - If you see version numbers — Node.js is installed! Close this window.

> **If you see "not recognized as a command":** Restart your computer and try again. Windows sometimes needs a restart to find newly installed programs.

---

## Step 1.2 — Install Git

**What is Git?**
Git is like a "save game" system for code. It tracks every change you make and lets you upload your code to GitHub.

**How to install:**

1. Go to: **https://git-scm.com/download/win**

2. The download will start automatically. The file will be named something like `Git-2.46.0-64-bit.exe`

3. Double-click the downloaded file

4. A setup window appears. Do the following:
   - Click **"Next"** on the license screen
   - Click **"Next"** (keep the default location: C:\Program Files\Git)
   - Click **"Next"** (keep default components — all boxes checked)
   - Click **"Next"** (default editor — you can change to Notepad if you want)
   - Select **"Override the default branch name"** and type `main`, then click **"Next"**
   - Keep clicking **"Next"** through all remaining screens (defaults are fine)
   - Click **"Install"**
   - Wait for installation to finish
   - Uncheck "View Release Notes" and click **"Finish"**

5. **Verify Git is installed:**
   - Open Command Prompt again (Windows key → type `cmd` → Enter)
   - Type: `git --version` and press Enter
   - You should see: `git version 2.46.0` (or similar)
   - Close the window

---

## Step 1.3 — Install Visual Studio Code (VS Code)

**What is VS Code?**
VS Code is a text editor designed for code. You will use it to open and edit your website files. Think of it as Microsoft Word, but for writing code.

**How to install:**

1. Go to: **https://code.visualstudio.com**

2. Click the big blue **"Download for Windows"** button

3. Run the downloaded file (`VSCodeUserSetup-x64-...exe`)

4. In the setup wizard:
   - Click **"I accept the agreement"** → **"Next"**
   - Click **"Next"** (default location)
   - Click **"Next"**
   - **IMPORTANT:** On the "Additional Tasks" screen, check ALL these boxes:
     - "Add 'Open with Code' action to Windows Explorer file context menu"
     - "Add 'Open with Code' action to Windows Explorer directory context menu"
     - "Register Code as an editor for supported file types"
     - "Add to PATH"
   - Click **"Next"** → **"Install"**
   - Click **"Finish"**

5. VS Code will open automatically after installation.

---

# PART 2 — CREATE YOUR ACCOUNTS

> These are free accounts. You do not need to pay for anything to get started.

---

## Step 2.1 — Create a GitHub Account

**What is GitHub?**
GitHub is like Google Drive, but specifically for code. It stores your website code safely online. It is used by millions of developers worldwide.

1. Go to: **https://github.com**

2. Click **"Sign up"** (top right corner)

3. Enter your email address (use your BHU email: tarunverma@bhu.ac.in)

4. Create a password (write it down somewhere safe!)

5. Choose a username — this will be part of your profile URL. Example: `abhinavbhu` or `aabhabhu-admin`

6. Click **"Continue"**

7. GitHub will ask you to solve a puzzle (to prove you are human). Complete it.

8. Check your email — GitHub will send a verification code. Enter that code on the website.

9. Answer the onboarding questions (or click "Skip personalization")

10. You now have a GitHub account!

---

## Step 2.2 — Create a Supabase Account

**What is Supabase?**
Supabase is your database. It stores all your data: bookings, room information, guest details, payments, etc. Without the database, your website has no memory.

1. Go to: **https://supabase.com**

2. Click **"Start your project"** (big green button)

3. Click **"Sign up with GitHub"** — this uses your GitHub account you just created. It is easier than creating a separate password.

4. GitHub will ask "Authorize Supabase?" — click **"Authorize supabase"**

5. You are now logged into Supabase!

---

## Step 2.3 — Create a Vercel Account

**What is Vercel?**
Vercel is where your website will actually live on the internet. It takes your code and makes it available to anyone with the website link.

1. Go to: **https://vercel.com**

2. Click **"Sign Up"**

3. Click **"Continue with GitHub"** — again, use your GitHub account

4. GitHub will ask "Authorize Vercel?" — click **"Authorize vercel"**

5. Vercel will ask what type of account — select **"Hobby"** (it is free!)

6. Enter your name and click **"Continue"**

7. You now have a Vercel account!

---

## Step 2.4 — Create a Razorpay Account (for payments)

**What is Razorpay?**
Razorpay processes payment when guests pay for their room bookings. It handles credit cards, UPI, and net banking.

1. Go to: **https://razorpay.com**

2. Click **"Sign Up"**

3. Fill in:
   - Business Name: AABHA BHU Guest House
   - Your name
   - Email: tarunverma@bhu.ac.in
   - Phone number
   - Create a password

4. Click **"Create Account"**

5. Check your email and verify your account

6. **Get your API Keys (you need these later):**
   - After logging in, look at the left sidebar
   - Click **"Settings"** (gear icon at the bottom)
   - Click **"API Keys"**
   - Click **"Generate Test Key"**
   - A box will appear showing:
     - **Key ID**: starts with `rzp_test_...`
     - **Key Secret**: a long random text
   - **IMPORTANT: Copy both and save them in a Notepad file on your Desktop right now.** The secret will only be shown ONCE.
   - Name your Notepad file: `AABHA BHU Secret Keys.txt`

---

## Step 2.5 — Create a Resend Account (for emails)

**What is Resend?**
Resend sends automatic emails to guests when they make a booking, when it is confirmed, etc.

1. Go to: **https://resend.com**

2. Click **"Sign Up"**

3. Enter your email and create a password, OR click **"Continue with GitHub"**

4. Verify your email address

5. **Get your API Key:**
   - In the dashboard, click **"API Keys"** in the left sidebar
   - Click **"+ Create API Key"**
   - Name it: `AABHA BHU Production`
   - Click **"Add"**
   - Copy the key that appears (starts with `re_...`)
   - Save it in your `AABHA BHU Secret Keys.txt` file on your Desktop

---

# PART 3 — SET UP YOUR DATABASE (SUPABASE)

> This is where all your website data (bookings, rooms, guests) will be stored.

---

## Step 3.1 — Create a New Supabase Project

1. Go to: **https://supabase.com** and log in

2. Click **"New project"** (green button)

3. Fill in the form:
   - **Organization**: Your name (auto-created)
   - **Project Name**: `aabha-bhu` (no spaces, use hyphens)
   - **Database Password**: Create a STRONG password.
     Example: `AabhaBHU@2024!Guest`
     **SAVE THIS PASSWORD in your Notepad file. You will need it later.**
   - **Region**: Select **"South Asia (Mumbai)"** — this makes your website fastest for Indian users
   - **Pricing Plan**: Free (the default)

4. Click **"Create new project"**

5. Wait 1–2 minutes. You will see a spinning loading screen. This is Supabase creating your database. Be patient.

6. When it finishes, you will see a dashboard. Good job — your database exists!

---

## Step 3.2 — Get Your Supabase API Keys

You need these keys to connect your website to the database.

1. In your Supabase project, look at the left sidebar

2. Click the **gear icon** at the bottom left (Settings)

3. Click **"API"** in the settings menu

4. You will see a section called **"Project API keys"**. Copy these values and save them in your Notepad file:
   - **Project URL**: looks like `https://abcdefgh.supabase.co`
   - **anon (public) key**: a very long string of letters and numbers. This is safe to use in the website.
   - **service_role key**: another long string. **This is SECRET — never share this publicly.**

5. Now go back to the left sidebar and click **"Settings"** → **"Database"**

6. Scroll down to **"Connection string"**. Copy the **"URI"** string and save it. It looks like:
   `postgresql://postgres:[YOUR-PASSWORD]@db.abcdefgh.supabase.co:5432/postgres`

---

## Step 3.3 — Create All Your Database Tables

Now you need to tell Supabase what kind of data to store. This is done by running a SQL script (a set of database instructions we have already written for you).

1. In your Supabase dashboard, click **"SQL Editor"** in the left sidebar (it looks like a code icon `</>`)

2. Click **"New query"** (top right)

3. Now open Windows Explorer and navigate to:
   ```
   C:\Users\Abhinav\Desktop\Claude Projects\aabha-bhu\supabase\
   ```

4. You will see a file called `schema.sql`. Right-click it → **"Open with"** → **"Notepad"**

5. Press **Ctrl + A** to select ALL the text in Notepad

6. Press **Ctrl + C** to copy it

7. Go back to your Supabase browser tab (the SQL Editor)

8. Click inside the big white text area

9. Press **Ctrl + A** to select any existing text, then press **Ctrl + V** to paste your schema

10. Click the green **"Run"** button (or press Ctrl + Enter)

11. Wait about 30 seconds. At the bottom you should see green text saying the queries ran successfully.

12. **Verify it worked:** Click **"Table Editor"** in the left sidebar. You should see a list of tables including: `profiles`, `rooms`, `bookings`, `payments`, etc. If you see these tables — the database is set up!

13. Now repeat steps 2–11, but this time open and run the `seed.sql` file from the same folder. This adds sample room data.

---

## Step 3.4 — Set Up Google Login (Optional but Recommended)

This lets guests log in with their Google account.

1. In Supabase, click **"Authentication"** in the left sidebar

2. Click **"Providers"**

3. Click **"Google"**

4. Toggle it to **"Enabled"**

5. For the Google credentials, you need to set up a Google OAuth app:
   - Go to: **https://console.cloud.google.com**
   - Sign in with a Google account
   - Click **"Create Project"** → name it `AABHA BHU` → click **"Create"**
   - Click **"APIs & Services"** → **"Credentials"**
   - Click **"+ CREATE CREDENTIALS"** → **"OAuth client ID"**
   - Select **"Web application"**
   - Under "Authorized redirect URIs", paste your Supabase callback URL.
     It looks like: `https://YOUR_PROJECT_ID.supabase.co/auth/v1/callback`
     (Find this in Supabase → Authentication → URL Configuration)
   - Click **"Create"**
   - Copy the **Client ID** and **Client Secret** back into Supabase Google settings

6. Click **"Save"** in Supabase

> **Note:** If this feels too complicated, skip it for now. Email/password login still works without Google.

---

## Step 3.5 — Set Up Your Email Sender (Resend)

By default, Supabase sends confirmation emails from its own address. To send from your own address:

1. In Supabase, click **"Settings"** (gear icon) → **"Authentication"**

2. Scroll to **"SMTP Settings"**

3. Toggle **"Enable Custom SMTP"** to ON

4. Fill in:
   - **Host**: `smtp.resend.com`
   - **Port**: `465`
   - **Username**: `resend`
   - **Password**: Your Resend API key (starts with `re_...`)
   - **Sender email**: `noreply@yourdomain.com` (or `aabhabhu@gmail.com` for now)
   - **Sender name**: `AABHA BHU Guest House`

5. Click **"Save"**

---

# PART 4 — PREPARE YOUR CODE

---

## Step 4.1 — Create Your .env.local File

**What is .env.local?**
This file contains your "secret passwords" (API keys) that the website uses to connect to Supabase, Razorpay, and Resend. It is never uploaded to GitHub (it is kept private on your computer and added to Vercel separately).

1. Open Windows Explorer

2. Navigate to: `C:\Users\Abhinav\Desktop\Claude Projects\aabha-bhu\`

3. You will see a file called `.env.local.example`

4. Right-click it and select **"Copy"**

5. Right-click in an empty area and select **"Paste"**

6. Rename the copied file from `.env.local.example` to `.env.local`
   - Right-click the copied file → **"Rename"**
   - Type `.env.local` (just a dot, then "env.local") and press Enter
   - If Windows says "Are you sure? Changing extensions may make files unusable" — click **"Yes"**

7. Right-click `.env.local` → **"Open with"** → **"Notepad"**

8. You will see the template. Fill in ALL values using the keys you saved in your `AABHA BHU Secret Keys.txt` file:

```
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...your anon key here...
SUPABASE_SERVICE_ROLE_KEY=eyJ...your service role key here...

RAZORPAY_KEY_ID=rzp_test_YOUR_KEY_ID
RAZORPAY_KEY_SECRET=YOUR_RAZORPAY_SECRET
NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_test_YOUR_KEY_ID

RESEND_API_KEY=re_YOUR_RESEND_KEY

NEXT_PUBLIC_APP_URL=http://localhost:3000
```

   - Replace everything after the `=` sign with your actual values
   - Do NOT add spaces around the `=` sign
   - Do NOT put quotes around the values

9. Save the file (Ctrl + S) and close Notepad

---

## Step 4.2 — Install Project Dependencies

**What are dependencies?**
Your website uses code written by other developers (like Supabase, Razorpay). These are called "packages" or "dependencies". npm (which came with Node.js) downloads and installs them.

1. Press the Windows key

2. Type `cmd` and press Enter (opens the black Command Prompt window)

3. You need to navigate to your project folder. Type this command and press Enter:
   ```
   cd "C:\Users\Abhinav\Desktop\Claude Projects\aabha-bhu"
   ```

4. You should now see the path in the window. Type this and press Enter:
   ```
   npm install
   ```

5. You will see a LOT of text scrolling. This is npm downloading all the packages your website needs. Wait for it to finish. It can take 2–5 minutes depending on your internet speed.

6. When it finishes, you should see something like: `added 500 packages` (the number may vary). There might be some yellow warnings — that is normal. Errors (in red) are not normal.

---

## Step 4.3 — Test Your Website Locally

Before uploading to the internet, let us make sure it works on your own computer first.

1. In the same Command Prompt window, type:
   ```
   npm run dev
   ```

2. Wait about 30 seconds. You will see text ending with something like:
   ```
   ▲ Next.js 14.2.5
   - Local: http://localhost:3000
   Ready in 2s
   ```

3. Open your web browser and go to: **http://localhost:3000**

4. You should see your AABHA BHU website! Click around and make sure the main pages load.

5. Try going to **http://localhost:3000/auth/login** — the login page should appear.

6. **To stop the local server:** Go back to the Command Prompt and press **Ctrl + C** twice.

> **If you see an error instead of the website:** The most common cause is a mistake in `.env.local`. Double-check that you copied all the keys correctly without extra spaces.

---

# PART 5 — UPLOAD YOUR CODE TO GITHUB

---

## Step 5.1 — Configure Git With Your Name

Before using Git for the first time, tell it who you are (this appears in your code history).

1. Open Command Prompt

2. Type these two commands (replace with YOUR name and email, then press Enter after each):
   ```
   git config --global user.name "Abhinav Verma"
   git config --global user.email "tarunverma@bhu.ac.in"
   ```

---

## Step 5.2 — Create a Repository on GitHub

**What is a repository (repo)?**
A repository is like a folder on GitHub that stores your project. Think of it as a Google Drive folder specifically for your website code.

1. Go to **https://github.com** and make sure you are logged in

2. Click the **"+"** button in the top right corner

3. Select **"New repository"**

4. Fill in:
   - **Repository name**: `aabha-bhu` (no spaces)
   - **Description**: `AABHA BHU Guest House Booking Website`
   - Select **"Private"** (your code is private — only you can see it)
   - Do NOT check "Add a README file"
   - Do NOT check "Add .gitignore"

5. Click **"Create repository"**

6. GitHub will show you an empty repository with instructions. **Keep this tab open** — you need the URL it shows.

7. Look for a section that says "...or push an existing repository from the command line". You will see commands that include your repository URL. It will look like:
   ```
   https://github.com/YOUR_USERNAME/aabha-bhu.git
   ```
   Copy this URL.

---

## Step 5.3 — Upload Your Code to GitHub

1. Open Command Prompt

2. Navigate to your project:
   ```
   cd "C:\Users\Abhinav\Desktop\Claude Projects\aabha-bhu"
   ```

3. Initialize Git in your project (this sets it up for tracking):
   ```
   git init
   ```

4. Check what files will be uploaded (you should see a lot of files listed in red):
   ```
   git status
   ```

5. Add ALL your files to be uploaded (the dot means "everything"):
   ```
   git add .
   ```

6. Create your first "save point" (called a commit). The -m is the message describing what you did:
   ```
   git commit -m "Initial commit: Complete AABHA BHU website"
   ```

7. Tell Git where to upload (replace YOUR_USERNAME with your GitHub username):
   ```
   git remote add origin https://github.com/YOUR_USERNAME/aabha-bhu.git
   ```

8. Set the main branch name:
   ```
   git branch -M main
   ```

9. Upload your code to GitHub:
   ```
   git push -u origin main
   ```

10. Git will ask for your GitHub username and password:
    - **Username**: your GitHub username
    - **Password**: This is NOT your GitHub password. You need a **Personal Access Token**.

**Getting a Personal Access Token:**
- Go to GitHub → Click your profile picture (top right) → **"Settings"**
- Scroll down the left sidebar → click **"Developer settings"**
- Click **"Personal access tokens"** → **"Tokens (classic)"**
- Click **"Generate new token"** → **"Generate new token (classic)"**
- **Note**: type `AABHA BHU deployment`
- **Expiration**: Select "No expiration" (or 1 year)
- **Scopes**: Check the box next to **"repo"** (this gives access to repositories)
- Click **"Generate token"** (green button at the bottom)
- **COPY THIS TOKEN IMMEDIATELY** — GitHub will ONLY show it once!
- Save it in your `AABHA BHU Secret Keys.txt` file

Now go back to the Command Prompt and paste this token as the "password".

11. After entering your credentials, the upload will start. You will see progress text. When done, you will see something like:
    ```
    Branch 'main' set up to track remote branch 'main' from 'origin'.
    ```

12. Go to your GitHub repository in the browser and refresh. You should now see all your files there!

---

# PART 6 — DEPLOY YOUR WEBSITE ON VERCEL

---

## Step 6.1 — Import Your GitHub Repository to Vercel

1. Go to **https://vercel.com** and log in

2. Click **"Add New..."** → **"Project"**

3. You will see a list of your GitHub repositories. Find **"aabha-bhu"** and click **"Import"**

4. Vercel will detect that it is a Next.js project. You will see a configuration screen.

5. **Configure the project:**
   - **Framework Preset**: Should automatically show "Next.js" — leave it
   - **Root Directory**: Leave as `./`
   - **Build Command**: Leave as default (`npm run build`)
   - **Output Directory**: Leave as default
   - Do NOT click "Deploy" yet — you need to add your secret keys first!

---

## Step 6.2 — Add Your Environment Variables to Vercel

This is the most important step. Without these, your website cannot connect to the database or process payments.

1. On the same Vercel configuration screen, look for the section **"Environment Variables"**

2. You need to add each variable one by one. For each variable:
   - Type the **NAME** in the first box
   - Type the **VALUE** in the second box
   - Click **"Add"**

Add ALL of these (use the values from your `AABHA BHU Secret Keys.txt` file):

| NAME | VALUE |
|------|-------|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Your Supabase anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Your Supabase service role key |
| `RAZORPAY_KEY_ID` | Your Razorpay Key ID (rzp_test_...) |
| `RAZORPAY_KEY_SECRET` | Your Razorpay Key Secret |
| `NEXT_PUBLIC_RAZORPAY_KEY_ID` | Same as RAZORPAY_KEY_ID |
| `RESEND_API_KEY` | Your Resend API key (re_...) |
| `NEXT_PUBLIC_APP_URL` | https://aabha-bhu.vercel.app |

> **For NEXT_PUBLIC_APP_URL:** Use `https://YOUR_PROJECT_NAME.vercel.app`
> Vercel will tell you the exact URL after first deployment — you can update this later.

3. After adding all variables, double-check each one. A typo here will break the website.

---

## Step 6.3 — Deploy!

1. Click the **"Deploy"** button

2. Vercel will now:
   - Download your code from GitHub
   - Install all packages
   - Build your website
   - Make it live on the internet

3. This takes about 2–5 minutes. You will see a progress screen with logs (text) scrolling.

4. When it is done, you will see a big **congratulations screen** with confetti (yes, Vercel does that!) and your website URL.

5. Your website URL will be something like: `https://aabha-bhu.vercel.app` or `https://aabha-bhu-YOUR_USERNAME.vercel.app`

6. Click **"Visit"** to open your live website!

---

## Step 6.4 — Test Your Live Website

Go through this checklist on your live website:

- [ ] Homepage loads and looks correct
- [ ] Rooms page shows your rooms
- [ ] Can create a new account (register)
- [ ] Can log in with that account
- [ ] Can browse and select a room for booking
- [ ] Admin login works (go to `your-url.vercel.app/admin/login`)
- [ ] Admin dashboard loads

> **If the website shows an error:** It is usually an environment variable issue. Go to Vercel → Your Project → Settings → Environment Variables and check all values carefully.

---

## Step 6.5 — Fix the App URL

Now that you know your real Vercel URL, update one environment variable:

1. In Vercel, click on your project → **"Settings"** tab → **"Environment Variables"**

2. Find `NEXT_PUBLIC_APP_URL` and click **"Edit"**

3. Change the value to your actual URL, for example:
   `https://aabha-bhu.vercel.app`

4. Click **"Save"**

5. Go to **"Deployments"** tab → Click the three dots next to your latest deployment → **"Redeploy"**

---

## Step 6.6 — Set Up the Razorpay Webhook

The webhook tells Razorpay to notify your website when a payment succeeds (even if the guest's internet disconnects mid-payment).

1. Log in to **https://razorpay.com**

2. In the left sidebar, click **"Settings"** → **"Webhooks"**

3. Click **"+ Add New Webhook"**

4. Fill in:
   - **Webhook URL**: `https://your-actual-url.vercel.app/api/payment/webhook`
     (Replace `your-actual-url` with your Vercel URL)
   - **Secret**: Create a random secret password (like `AabhaBHU@Webhook2024!`)
     Save this in your `AABHA BHU Secret Keys.txt` file
   - **Active Events**: Check these boxes:
     - `payment.captured`
     - `payment.failed`
     - `refund.created`
     - `refund.processed`

5. Click **"Create Webhook"**

6. Now add this webhook secret to Vercel:
   - Go to Vercel → Project → Settings → Environment Variables
   - Add: `RAZORPAY_WEBHOOK_SECRET` = your webhook secret
   - Redeploy the project

---

# PART 7 — SET UP ADMIN ACCESS

---

## Step 7.1 — Create Your Admin Account

1. Go to your website and register a new account using the Register page

2. Use an email you control (e.g., tarunverma@bhu.ac.in)

3. Check your email for the verification link and click it

4. Now you need to give this account admin privileges. Go to Supabase:
   - Supabase → SQL Editor → New Query
   - Type this (replace the email with yours):
   ```sql
   UPDATE profiles
   SET role = 'admin'
   WHERE email = 'tarunverma@bhu.ac.in';
   ```
   - Click **"Run"**

5. Now go to `https://your-website.vercel.app/admin/login`

6. Log in with the same email and password

7. You should see the Admin Dashboard!

---

# PART 8 — CONNECT A CUSTOM DOMAIN (Optional)

> Skip this section if you are happy with your `.vercel.app` URL for now.
> You need to purchase a domain for this (costs about ₹500–₹1500/year from GoDaddy or Namecheap).

---

## Step 8.1 — Purchase a Domain

1. Go to **https://www.namecheap.com** or **https://www.godaddy.com**

2. Search for `aabhabhu.com` (or any name you want)

3. If it is available, purchase it. Choose a 1-year or 2-year plan.

4. Create an account and complete payment.

---

## Step 8.2 — Connect Domain to Vercel

1. In Vercel, go to your project → **"Settings"** tab → **"Domains"**

2. Type your domain name (e.g., `aabhabhu.com`) and click **"Add"**

3. Vercel will show you DNS records you need to add. There will be two:
   - Type: **A Record**, Name: **@**, Value: `76.76.19.19`
   - Type: **CNAME Record**, Name: **www**, Value: `cname.vercel-dns.com`

4. Go to your domain registrar (Namecheap or GoDaddy) and find **"DNS Management"** or **"Advanced DNS"**

5. Add both records shown by Vercel

6. Wait 15–30 minutes for the changes to take effect (sometimes up to 24 hours)

7. In Vercel, click **"Verify"** next to your domain. When it shows a green checkmark, your domain is connected!

8. Update your `NEXT_PUBLIC_APP_URL` environment variable in Vercel to `https://aabhabhu.com` and redeploy.

---

# PART 9 — HOW TO UPDATE YOUR WEBSITE

> Every time you make a change to your website code, follow these steps to publish the update.

---

## Step 9.1 — The Update Workflow

Think of updating like this:
1. Make changes on your computer (edit files)
2. Save the changes to Git (commit)
3. Upload to GitHub (push)
4. Vercel automatically detects the upload and updates your live website!

You only need to do steps 2 and 3 — Vercel handles step 4 automatically.

---

## Step 9.2 — Making and Publishing an Update

**Example: You want to change the room price from ₹2500 to ₹2800**

1. Open VS Code: Right-click your project folder → "Open with Code"

2. Find and edit the file you want to change (in this case, you would go to Supabase SQL Editor and run:)
   ```sql
   UPDATE rooms SET price_per_night = 2800 WHERE room_number = '101';
   ```

3. For code changes (like changing text on the website), edit the file in VS Code and save it.

4. Open Command Prompt and navigate to your project:
   ```
   cd "C:\Users\Abhinav\Desktop\Claude Projects\aabha-bhu"
   ```

5. Check what you changed:
   ```
   git status
   ```
   You will see a list of modified files in red.

6. Add all your changes:
   ```
   git add .
   ```

7. Save the changes with a description:
   ```
   git commit -m "Updated room price for Room 101"
   ```

8. Upload to GitHub:
   ```
   git push
   ```

9. Go to Vercel and watch your project — it will automatically start rebuilding and deploying!

10. In about 2–3 minutes, your live website will show the updated version.

---

# PART 10 — GOING LIVE (Switching from Test to Production)

> Right now your website uses Razorpay TEST mode (no real money is processed).
> When you are ready to accept real payments, do this:

---

## Step 10.1 — Complete Razorpay KYC

1. Log in to Razorpay

2. Click **"Activate Your Account"** in the top banner (or go to Settings → Business Settings)

3. Fill in all business details:
   - Business type: Proprietorship or Trust (for BHU Guest House)
   - PAN card details
   - Bank account details (for receiving payments)
   - Upload required documents (PAN, address proof, bank statement)

4. Submit for verification. This takes 1–3 business days.

---

## Step 10.2 — Switch to Live API Keys

Once Razorpay approves your account:

1. In Razorpay → Settings → API Keys → Switch to **"Live Mode"**

2. Generate **Live API Keys** (starts with `rzp_live_...`)

3. In Vercel → Settings → Environment Variables, update:
   - `RAZORPAY_KEY_ID` = your live key ID
   - `RAZORPAY_KEY_SECRET` = your live key secret
   - `NEXT_PUBLIC_RAZORPAY_KEY_ID` = your live key ID

4. Update the Razorpay webhook URL to use the live endpoint too

5. Redeploy your Vercel project

6. Test with a real small payment to confirm it works!

---

# TROUBLESHOOTING — Common Problems and Solutions

---

## Problem: "Page Not Found" on your website

**Solution:** Make sure the URL is exactly right. Try going to the home page first (`https://your-site.vercel.app`).

---

## Problem: "Internal Server Error" on your website

**Solution:**
1. Go to Vercel → Your Project → Deployments
2. Click on the latest deployment
3. Click "View Function Logs"
4. Look for red error messages — they tell you what went wrong
5. Most common cause: missing or wrong environment variable

---

## Problem: Login doesn't work

**Solution:**
1. Check that you verified your email (look for verification email from Supabase)
2. In Supabase → Authentication → URL Configuration, make sure your Site URL matches your Vercel URL

---

## Problem: Payments don't work

**Solution:**
1. Make sure you are using TEST keys for testing (rzp_test_...)
2. Use the test card: `4111 1111 1111 1111`, any future expiry, any 3-digit CVV

---

## Problem: "git push" says permission denied

**Solution:**
1. Delete the remote and add it again with your username in the URL:
   ```
   git remote remove origin
   git remote add origin https://YOUR_USERNAME@github.com/YOUR_USERNAME/aabha-bhu.git
   ```
2. When asked for password, use your Personal Access Token (not your GitHub password)

---

## Problem: Website works locally but not on Vercel

**Solution:**
The most common cause is environment variables. Go to Vercel → Settings → Environment Variables and check every single value. Make sure there are no extra spaces before or after the values.

---

# QUICK REFERENCE CARD

Save this section — you will use it often!

## Daily workflow (when making changes):
```
1. Make your changes in VS Code
2. Open Command Prompt
3. cd "C:\Users\Abhinav\Desktop\Claude Projects\aabha-bhu"
4. git add .
5. git commit -m "Describe what you changed"
6. git push
7. Wait 2-3 minutes, then check Vercel
```

## Important URLs:
- Your website: `https://aabha-bhu.vercel.app` (or your custom domain)
- Admin panel: `https://your-site/admin/login`
- Supabase: `https://supabase.com`
- Vercel: `https://vercel.com`
- Razorpay: `https://razorpay.com`

## Important local commands:
```
npm run dev     — Start website on your computer (http://localhost:3000)
npm run build   — Build the website (checks for errors)
git status      — See what files you changed
git add .       — Stage all changes
git push        — Upload to GitHub
```

---

# CONGRATULATIONS!

You have successfully:
- Installed all required software
- Created accounts on GitHub, Supabase, Vercel, Razorpay, and Resend
- Set up your database with all tables
- Uploaded your code to GitHub
- Deployed your website to the internet
- Learned how to update your website

Your AABHA BHU Guest House website is now live!

---

*Guide created for AABHA BHU Guest House Booking Website*
*Last updated: 2026*
