# Contributing to CAD Software

Thank you for your interest in contributing to this CAD software project!

## Development Setup

1. Fork the repository
2. Clone your fork: `git clone https://github.com/your-username/CAD.git`
3. Install dependencies: `make install`
4. Start the development environment: `make up`

## Contribution Guidelines

### Code Style

**JavaScript/Node.js:**
- Use ES6+ features
- Follow Airbnb JavaScript Style Guide
- Use meaningful variable names
- Add comments for complex logic

**Python:**
- Follow PEP 8 style guide
- Use type hints where appropriate
- Write docstrings for functions and classes

**React:**
- Use functional components and hooks
- Keep components small and focused
- Use Material-UI components consistently

### Commit Messages

Use clear and descriptive commit messages:
- `feat: Add new geometry calculation feature`
- `fix: Resolve authentication token expiration issue`
- `docs: Update API documentation`
- `refactor: Improve project service performance`
- `test: Add tests for export service`

### Pull Request Process

1. Create a new branch: `git checkout -b feature/your-feature-name`
2. Make your changes
3. Write/update tests
4. Ensure all tests pass
5. Update documentation if needed
6. Commit your changes
7. Push to your fork
8. Create a Pull Request

### Testing

- Write unit tests for new features
- Ensure existing tests pass
- Run `make test` before submitting PR

### Code Review

All submissions require review. We use GitHub pull requests for this purpose.

## Project Structure

Please familiarize yourself with the project structure before contributing:
- `/services/*` - Backend microservices
- `/frontend` - React frontend
- `/shared` - Shared utilities and types
- `/infrastructure` - Infrastructure configurations

## Areas for Contribution

- Bug fixes
- New CAD features
- Performance improvements
- Documentation
- Tests
- UI/UX improvements

## Questions?

Feel free to open an issue for any questions or discussions.

Thank you for contributing!
