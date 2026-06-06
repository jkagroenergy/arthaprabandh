#!/bin/bash

# ArthaPrabandha GitHub Synchronization Helper
# This script automates staging, committing, pulling latest changes, and pushing.

# Text styling
BOLD="\033[1m"
GREEN="\033[32m"
BLUE="\033[34m"
YELLOW="\033[33m"
RED="\033[31m"
RESET="\033[0m"

echo -e "${BLUE}${BOLD}🔄 ArthaPrabandha Git Synchronizer${RESET}"
echo -e "----------------------------------"

# 1. Check if git is initialized
if [ ! -d .git ]; then
    echo -e "${RED}❌ Error: Not a git repository. Please initialize git first.${RESET}"
    exit 1
fi

# 2. Check if a remote origin is configured
if ! git remote | grep -q "origin"; then
    echo -e "${YELLOW}⚠️  Warning: No remote 'origin' configured yet.${RESET}"
    echo -e "Once you have linked your GitHub repository, this script will be able to push and pull."
    echo -e "To link a remote repository, run:"
    echo -e "  ${BOLD}git remote add origin git@github.com:yourusername/your-repo.git${RESET}\n"
fi

# 3. Check for local modifications
HAS_CHANGES=false
if ! git diff --quiet || ! git diff --cached --quiet || [ -n "$(git ls-files --others --exclude-standard)" ]; then
    HAS_CHANGES=true
fi

# 4. Stage and commit local changes first (if any)
if [ "$HAS_CHANGES" = true ]; then
    echo -e "\n${BOLD}Local Changes Detected:${RESET}"
    git status -s

    # Get commit message
    COMMIT_MSG="$1"
    if [ -z "$COMMIT_MSG" ]; then
        echo -e -n "\n${BOLD}📝 Enter commit message [Auto-Sync]: ${RESET}"
        read -r COMMIT_MSG
        if [ -z "$COMMIT_MSG" ]; then
            COMMIT_MSG="Sync at $(date '+%Y-%m-%d %H:%M:%S')"
        fi
    fi

    echo -e "\n${BLUE}💾 Staging changes...${RESET}"
    git add .

    echo -e "${BLUE}💾 Committing changes...${RESET}"
    if git commit -m "$COMMIT_MSG"; then
        echo -e "${GREEN}✅ Changes committed successfully: \"$COMMIT_MSG\"${RESET}"
    else
        echo -e "${RED}❌ Failed to commit changes.${RESET}"
        exit 1
    fi
else
    echo -e "${GREEN}✨ No local changes to commit.${RESET}"
fi

# 5. Pull latest changes from GitHub
if git remote | grep -q "origin"; then
    # Check if the remote main branch exists yet
    if git ls-remote --heads origin main | grep -q "main"; then
        echo -e "\n${BLUE}📥 Pulling latest changes from GitHub...${RESET}"
        if git pull origin main --rebase; then
            echo -e "${GREEN}✅ Local repository is up-to-date with remote.${RESET}"
        else
            echo -e "${RED}❌ Error pulling changes. Please resolve conflicts manually.${RESET}"
            exit 1
        fi
    else
        echo -e "\n${YELLOW}ℹ️  Remote 'main' branch does not exist yet. Skipping pull for initial push.${RESET}"
    fi
fi

# 6. Push to GitHub
if git remote | grep -q "origin"; then
    echo -e "\n${BLUE}📤 Pushing changes to GitHub...${RESET}"
    if git push origin main; then
        echo -e "${GREEN}🚀 Perfect! Projects are in sync with GitHub!${RESET}"
        echo -e "${GREEN}💡 Note: If you linked this GitHub repo to Vercel, it is now automatically deploying!${RESET}"
    else
        echo -e "${RED}❌ Push failed. Please check your network or GitHub permissions.${RESET}"
        exit 1
    fi
else
    echo -e "\n${YELLOW}ℹ️  Changes saved locally. Configure a remote 'origin' to push to GitHub.${RESET}"
fi

# 7. Optional Vercel Direct Deploy
echo -n -e "\n${BLUE}⚡ Would you like to deploy directly via Vercel CLI now? (y/N): ${RESET}"
read -r DEPLOY_VERCEL
if [[ "$DEPLOY_VERCEL" =~ ^[Yy]$ ]]; then
    echo -e "${BLUE}📦 Starting Vercel deployment for arthaprabandha-react-app...${RESET}"
    npx vercel --cwd arthaprabandha-react-app --prod
fi
