using HomeCare.API.Common.Constants;
using Microsoft.AspNetCore.SignalR;

namespace HomeCare.API.Hubs
{
    public class BookingHub : Hub
    {
        public async Task JoinAdminRoom()
        {
            await Groups.AddToGroupAsync(Context.ConnectionId, SignalRConstants.AdminBookingsGroup);
        }
    }
}
