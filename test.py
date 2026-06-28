import asyncio
import cognee

async def main():
    await cognee.add("Doug is the groom. The wedding is Sunday.")
    await cognee.cognify()
    result = await cognee.search("Who is the groom?")
    print(result)

asyncio.run(main())