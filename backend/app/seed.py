import asyncio
from datetime import datetime, timezone, timedelta
import random
from sqlalchemy.future import select
from app.database import engine, Base, async_session_maker
from app.models.user import User
from app.models.course import Course
from app.models.job import Job
from app.models.progress import Progress
from app.models.post import Post
from app.core.security import get_password_hash, generate_id

async def seed_database():
    print("Connecting to database and creating tables...")
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)
        await conn.run_sync(Base.metadata.create_all)

    async with async_session_maker() as session:
        print("Seeding users...")
        admin = User(
            id=generate_id(),
            name="Admin User",
            email="admin@neurallearn.io",
            hashed_password=get_password_hash("password123"),
            role="admin",
            avatar="https://i.pravatar.cc/150?img=1",
            bio="Platform administrator",
            notifications=[{
                "id": generate_id(),
                "_id": generate_id(),
                "text": "Welcome to NeuralLearn Admin Dashboard!",
                "icon": "⚡",
                "read": False,
                "createdAt": datetime.now(timezone.utc).isoformat()
            }]
        )

        instructor = User(
            id=generate_id(),
            name="Dr. Sarah Chen",
            email="sarah@neurallearn.io",
            hashed_password=get_password_hash("password123"),
            role="instructor",
            avatar="https://i.pravatar.cc/150?img=5",
            bio="ML researcher with 10+ years experience at Google Brain.",
            notifications=[{
                "id": generate_id(),
                "_id": generate_id(),
                "text": "Welcome Instructor Dr. Sarah Chen!",
                "icon": "🎓",
                "read": False,
                "createdAt": datetime.now(timezone.utc).isoformat()
            }]
        )

        student = User(
            id=generate_id(),
            name="Alex Morgan",
            email="alex@neurallearn.io",
            hashed_password=get_password_hash("password123"),
            role="student",
            avatar="https://i.pravatar.cc/150?img=8",
            bio="Aspiring ML engineer, building projects.",
            streak=5,
            total_hours=14.5,
            notifications=[{
                "id": generate_id(),
                "_id": generate_id(),
                "text": "Welcome to NeuralLearn, Alex!",
                "icon": "🎉",
                "read": False,
                "createdAt": datetime.now(timezone.utc).isoformat()
            }]
        )

        session.add_all([admin, instructor, student])
        await session.flush()

        print("Seeding courses...")
        courses_data = [
            Course(
                id=generate_id(),
                title="Advanced Machine Learning",
                slug="advanced-machine-learning",
                instructor_id=instructor.id,
                category="AI/ML",
                level="Advanced",
                price=7499.0,
                description="Master deep learning, neural networks, and production ML systems.",
                short_description="Deep learning, neural networks, transformers & production ML systems.",
                thumbnail="https://images.unsplash.com/photo-1677442136019-21780ecad995?w=600",
                duration="42h",
                total_lessons=9,
                rating=4.9,
                total_students=12847,
                tags=["Python", "TensorFlow", "PyTorch", "LLMs"],
                sections=[
                    {
                        "id": generate_id(),
                        "title": "Introduction to ML",
                        "order": 1,
                        "lessons": [
                            {"id": generate_id(), "title": "What is Machine Learning?", "duration": "12:30", "type": "video", "videoUrl": "https://www.youtube.com/embed/ukzFI9rgwfU", "isPreview": True, "order": 1},
                            {"id": generate_id(), "title": "Setting Up Your Environment", "duration": "08:45", "type": "video", "videoUrl": "https://www.youtube.com/embed/ukzFI9rgwfU", "isPreview": True, "order": 2},
                            {"id": generate_id(), "title": "Python Refresher", "duration": "20:00", "type": "video", "videoUrl": "https://www.youtube.com/embed/ukzFI9rgwfU", "isPreview": False, "order": 3},
                        ],
                    },
                    {
                        "id": generate_id(),
                        "title": "Supervised Learning",
                        "order": 2,
                        "lessons": [
                            {"id": generate_id(), "title": "Linear Regression", "duration": "18:20", "type": "video", "videoUrl": "https://www.youtube.com/embed/ukzFI9rgwfU", "isPreview": False, "order": 1},
                            {"id": generate_id(), "title": "Logistic Regression", "duration": "22:15", "type": "video", "videoUrl": "https://www.youtube.com/embed/ukzFI9rgwfU", "isPreview": False, "order": 2},
                            {"id": generate_id(), "title": "Decision Trees", "duration": "25:00", "type": "video", "videoUrl": "https://www.youtube.com/embed/ukzFI9rgwfU", "isPreview": False, "order": 3},
                        ],
                    },
                    {
                        "id": generate_id(),
                        "title": "Neural Networks",
                        "order": 3,
                        "lessons": [
                            {"id": generate_id(), "title": "Intro to Neural Networks", "duration": "30:00", "type": "video", "videoUrl": "https://www.youtube.com/embed/ukzFI9rgwfU", "isPreview": False, "order": 1},
                            {"id": generate_id(), "title": "Backpropagation Deep Dive", "duration": "35:00", "type": "video", "videoUrl": "https://www.youtube.com/embed/ukzFI9rgwfU", "isPreview": False, "order": 2},
                            {"id": generate_id(), "title": "Quiz: Neural Networks", "duration": "10:00", "type": "quiz", "isPreview": False, "order": 3},
                        ],
                    },
                ],
                is_published=True,
                is_featured=True,
            ),
            Course(
                id=generate_id(),
                title="Full-Stack Web Development",
                slug="full-stack-web-development",
                instructor_id=instructor.id,
                category="Web Dev",
                level="Intermediate",
                price=6599.0,
                description="Build production-grade web apps with React, Node.js, and PostgreSQL.",
                short_description="Full stack mastery from zero to full deployment.",
                thumbnail="https://images.unsplash.com/photo-1627398242454-45a1465c2479?w=600",
                duration="68h",
                total_lessons=5,
                rating=4.8,
                total_students=23156,
                tags=["React", "Python", "PostgreSQL", "FastAPI"],
                sections=[
                    {
                        "id": generate_id(),
                        "title": "Modern Frontend & API Foundations",
                        "order": 1,
                        "lessons": [
                            {"id": generate_id(), "title": "HTML & CSS Architectures", "duration": "20:00", "type": "video", "videoUrl": "https://www.youtube.com/embed/ukzFI9rgwfU", "isPreview": True, "order": 1},
                            {"id": generate_id(), "title": "React 18 & Modern Hooks", "duration": "25:00", "type": "video", "videoUrl": "https://www.youtube.com/embed/ukzFI9rgwfU", "isPreview": False, "order": 2},
                            {"id": generate_id(), "title": "FastAPI & Async PostgreSQL", "duration": "35:00", "type": "video", "videoUrl": "https://www.youtube.com/embed/ukzFI9rgwfU", "isPreview": False, "order": 3},
                        ],
                    },
                    {
                        "id": generate_id(),
                        "title": "State Management & Production Deployments",
                        "order": 2,
                        "lessons": [
                            {"id": generate_id(), "title": "Zustand & TanStack Query", "duration": "28:00", "type": "video", "videoUrl": "https://www.youtube.com/embed/ukzFI9rgwfU", "isPreview": False, "order": 1},
                            {"id": generate_id(), "title": "Docker, CI/CD, and Cloud Deployments", "duration": "45:00", "type": "video", "videoUrl": "https://www.youtube.com/embed/ukzFI9rgwfU", "isPreview": False, "order": 2},
                        ],
                    },
                ],
                is_published=True,
                is_featured=True,
            ),
            Course(
                id=generate_id(),
                title="UI/UX Design Mastery",
                slug="ui-ux-design-mastery",
                instructor_id=instructor.id,
                category="Design",
                level="Beginner",
                price=5799.0,
                description="Design stunning interfaces with Figma. Learn design systems, prototyping.",
                short_description="Design systems, micro-interactions, Figma to code.",
                thumbnail="https://images.unsplash.com/photo-1561070791-2526d30994b5?w=600",
                duration="28h",
                total_lessons=2,
                rating=4.7,
                total_students=8932,
                tags=["Figma", "Design Systems", "UX", "UI"],
                sections=[
                    {
                        "id": generate_id(),
                        "title": "Design Fundamentals",
                        "order": 1,
                        "lessons": [
                            {"id": generate_id(), "title": "Color Theory & Contrast", "duration": "15:00", "type": "video", "videoUrl": "https://www.youtube.com/embed/ukzFI9rgwfU", "isPreview": True, "order": 1},
                            {"id": generate_id(), "title": "Typography Systems & Hierarchies", "duration": "18:00", "type": "video", "videoUrl": "https://www.youtube.com/embed/ukzFI9rgwfU", "isPreview": False, "order": 2},
                        ],
                    },
                ],
                is_published=True,
                is_featured=True,
            ),
            Course(
                id=generate_id(),
                title="Data Science with Python",
                slug="data-science-python",
                instructor_id=instructor.id,
                category="Data Science",
                level="Intermediate",
                price=6199.0,
                description="From data wrangling to predictive modeling. Master Pandas, NumPy, Scikit-learn.",
                short_description="Hands-on data analytics, visualization and modeling.",
                thumbnail="https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600",
                duration="54h",
                total_lessons=2,
                rating=4.8,
                total_students=18764,
                tags=["Python", "Pandas", "Scikit-learn"],
                sections=[
                    {
                        "id": generate_id(),
                        "title": "Data Wrangling & Exploration",
                        "order": 1,
                        "lessons": [
                            {"id": generate_id(), "title": "Pandas Fundamentals", "duration": "22:00", "type": "video", "videoUrl": "https://www.youtube.com/embed/ukzFI9rgwfU", "isPreview": True, "order": 1},
                            {"id": generate_id(), "title": "NumPy Deep Dive", "duration": "20:00", "type": "video", "videoUrl": "https://www.youtube.com/embed/ukzFI9rgwfU", "isPreview": False, "order": 2},
                        ],
                    },
                ],
                is_published=True,
                is_featured=False,
            ),
            Course(
                id=generate_id(),
                title="Cloud Architecture on AWS",
                slug="cloud-architecture-aws",
                instructor_id=instructor.id,
                category="Cloud",
                level="Advanced",
                price=9999.0,
                description="Architect scalable cloud systems. Prepare for AWS Solutions Architect cert.",
                short_description="Scalable cloud architectures, serverless, microservices.",
                thumbnail="https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=600",
                duration="46h",
                total_lessons=2,
                rating=4.9,
                total_students=9871,
                tags=["AWS", "DevOps", "Terraform", "Docker"],
                sections=[
                    {
                        "id": generate_id(),
                        "title": "AWS Fundamentals & Security",
                        "order": 1,
                        "lessons": [
                            {"id": generate_id(), "title": "IAM & Security Best Practices", "duration": "25:00", "type": "video", "videoUrl": "https://www.youtube.com/embed/ukzFI9rgwfU", "isPreview": True, "order": 1},
                            {"id": generate_id(), "title": "EC2, ECS & Autoscaling", "duration": "30:00", "type": "video", "videoUrl": "https://www.youtube.com/embed/ukzFI9rgwfU", "isPreview": False, "order": 2},
                        ],
                    },
                ],
                is_published=True,
                is_featured=False,
            )
        ]

        for c in courses_data:
            c.recalculate_metrics()
            session.add(c)
        await session.flush()

        instructor.created_courses = [c.id for c in courses_data]

        print("Seeding jobs...")
        jobs_data = [
            Job(id=generate_id(), title="AI/ML Engineer", company="Anthropic", location="Remote", salary="₹18L-₹26L", type="Full-time", tags=["Python", "PyTorch", "LLMs", "RAG"], description="Build cutting-edge AI reasoning and foundational models.", apply_url="https://anthropic.com/careers", posted_by=admin.id),
            Job(id=generate_id(), title="Senior Full-Stack Developer", company="Vercel", location="Remote / SF", salary="₹16L-₹24L", type="Full-time", tags=["React", "TypeScript", "Next.js", "Python"], description="Shape the future of frontend cloud workflows.", apply_url="https://vercel.com/careers", posted_by=admin.id),
            Job(id=generate_id(), title="AI Research Scientist", company="OpenAI", location="San Francisco, CA", salary="₹25L-₹35L", type="Full-time", tags=["Python", "Deep Learning", "Transformers"], description="Drive breakthroughs in artificial intelligence research.", apply_url="https://openai.com/careers", posted_by=admin.id),
            Job(id=generate_id(), title="DevOps & Platform Engineer", company="Stripe", location="Remote", salary="₹15L-₹22L", type="Full-time", tags=["AWS", "Kubernetes", "CI/CD", "Terraform"], description="Scale global financial infrastructure.", apply_url="https://stripe.com/jobs", posted_by=admin.id),
            Job(id=generate_id(), title="Lead Product Designer", company="Figma", location="Remote", salary="₹14L-₹20L", type="Contract", tags=["Figma", "Design Systems", "Prototyping"], description="Design beautiful, intuitive interfaces for the design platform.", apply_url="https://figma.com/careers", posted_by=admin.id),
        ]
        for j in jobs_data:
            session.add(j)

        print("Enrolling student and generating progress...")
        enrolled_courses = courses_data[:3]
        student.enrolled_courses = [c.id for c in enrolled_courses]

        for course in enrolled_courses:
            total_l = course.total_lessons or 1
            completed_count = max(1, min(total_l, int(total_l * 0.6)))
            all_lessons = [l["id"] for s in course.sections for l in s.get("lessons", [])]
            completed_lessons = all_lessons[:completed_count]
            pct = round((len(completed_lessons) / total_l) * 100)

            prog = Progress(
                id=generate_id(),
                user_id=student.id,
                course_id=course.id,
                completed_lessons=completed_lessons,
                current_lesson=completed_lessons[-1] if completed_lessons else None,
                progress_percent=pct,
                time_spent=pct * 120,
                last_accessed=datetime.now(timezone.utc) - timedelta(days=random.randint(0, 5)),
                completed=(pct == 100),
                certificate_issued=(pct == 100)
            )
            session.add(prog)

        print("Seeding community posts...")
        post1 = Post(
            id=generate_id(),
            author_id=instructor.id,
            title="How to transition from software engineering to AI/ML engineering in 2026",
            content="The landscape has shifted rapidly with foundational models, agentic workflows, and fine-tuning. Here are my top 5 recommendations for building real-world AI systems...",
            tags=["AI/ML", "Career", "Python"],
            views=240,
            is_pinned=True,
            likes=[student.id, admin.id],
            comments=[{
                "id": generate_id(),
                "_id": generate_id(),
                "user": {"_id": student.id, "id": student.id, "name": student.name, "avatar": student.avatar},
                "content": "Incredible insights Dr. Sarah! The section on evaluation frameworks was super helpful.",
                "createdAt": datetime.now(timezone.utc).isoformat()
            }]
        )
        post2 = Post(
            id=generate_id(),
            author_id=student.id,
            title="Just completed my first Deep Learning model on NeuralLearn!",
            content="Built a multi-modal classifier using PyTorch and FastAPI backend. Thanks to everyone in the community for the feedback on yesterday's discussion!",
            tags=["Showcase", "PyTorch", "Milestone"],
            views=118,
            likes=[instructor.id]
        )
        session.add_all([post1, post2])

        await session.commit()
        print("\n==========================================")
        print("✅ DATABASE SEED COMPLETE!")
        print("Admin user:      admin@neurallearn.io  / password123")
        print("Instructor user: sarah@neurallearn.io  / password123")
        print("Student user:    alex@neurallearn.io   / password123")
        print("==========================================\n")

if __name__ == "__main__":
    asyncio.run(seed_database())
